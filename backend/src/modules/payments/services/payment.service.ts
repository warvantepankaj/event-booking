import mongoose from "mongoose";

import { AppError } from "../../../errors/AppError.js";

import { env } from "../../../config/env.js";

import { getRazorpayClient } from "../../../config/razorpay.js";

import BookingService from "../../bookings/services/booking.service.js";

import { BookingModel } from "../../bookings/models/booking.model.js";

import {
  BookingStatus,
  BookingType,
} from "../../bookings/booking.types.js";

import { PaymentOrderModel } from "../models/paymentOrder.model.js";

import {
  PaymentOrderStatus,
  PaymentProvider,
  PaymentCurrency,
} from "../payment.types.js";

import RazorpayService from "./razorpay.service.js";

type GatewayOrder = Awaited<
  ReturnType<typeof RazorpayService.fetchOrder>
>;

class PaymentService {
  // Create a predictable and unique receipt
  private generateReceipt(bookingId: string): string {
    return `eventify_${bookingId}`;
  }

  // Verify Razorpay order details
  private validateGatewayOrder(
    order: GatewayOrder,
    receipt: string,
    amountInPaise: number,
  ): void {
    if (
      !order ||
      !/^order_[a-zA-Z0-9]+$/.test(order.id) ||
      order.receipt !== receipt ||
      Number(order.amount) !== amountInPaise ||
      order.currency !== PaymentCurrency.INR
    ) {
      throw new AppError(
        502,
        "PAYMENT_ORDER_MISMATCH",
        "Payment order details could not be verified",
      );
    }
  }

  // Create or reuse a payment order
  async createPaymentOrder(
    bookingId: string,
    userId: string,
  ) {
    // Step 1: Verify booking eligibility and ownership
    const booking =
      await BookingService.getBookingForPayment(
        bookingId,
        userId,
      );

    // Step 2: Validate payment amount
    if (
      !Number.isSafeInteger(booking.amountInPaise) ||
      booking.amountInPaise < 100
    ) {
      throw new AppError(
        409,
        "INVALID_PAYMENT_AMOUNT",
        "Invalid booking payment amount",
      );
    }

    // Step 3: Validate currency
    if (booking.currency !== PaymentCurrency.INR) {
      throw new AppError(
        409,
        "UNSUPPORTED_PAYMENT_CURRENCY",
        "Only INR payments are supported",
      );
    }

    // Verify configuration before creating a local order
    getRazorpayClient();

    const receipt = this.generateReceipt(
      booking._id.toString(),
    );

    // Step 4: Check for an existing payment order
    let paymentOrder = await PaymentOrderModel.findOne({
      bookingId: booking._id,
    });

    let createdLocally = false;

    // Step 5: Create one local order per booking
    if (!paymentOrder) {
      try {
        paymentOrder =
          await mongoose.connection.transaction(
            async (session) => {
              // Write to the booking document to coordinate
              // with cancellation and expiration transactions
              const eligibleBooking =
                await BookingModel.findOneAndUpdate(
                  {
                    _id: booking._id,
                    userId: booking.userId,
                    bookingType: BookingType.PAID,
                    status: BookingStatus.PENDING_PAYMENT,
                    expiresAt: {
                      $gt: new Date(),
                    },
                    amountInPaise: booking.amountInPaise,
                    currency: booking.currency,
                  },
                  {
                    $inc: {
                      __v: 1,
                    },
                  },
                  {
                    session,
                    returnDocument: "after",
                  },
                );

              if (!eligibleBooking) {
                throw new AppError(
                  409,
                  "BOOKING_NOT_PAYABLE",
                  "Booking is no longer eligible for payment",
                );
              }

              const localOrder = new PaymentOrderModel({
                bookingId: booking._id,

                userId: booking.userId,

                provider: PaymentProvider.RAZORPAY,

                receipt,

                amountInPaise: booking.amountInPaise,

                currency: PaymentCurrency.INR,

                status: PaymentOrderStatus.PENDING,
              });

              await localOrder.save({ session });

              return localOrder;
            },
          );

        createdLocally = true;
      } catch (error) {
        // Handle concurrent payment order requests
        if (
          error instanceof mongoose.mongo.MongoServerError &&
          error.code === 11000
        ) {
          paymentOrder = await PaymentOrderModel.findOne({
            bookingId: booking._id,
          });

          if (!paymentOrder) {
            throw error;
          }
        } else {
          throw error;
        }
      }
    }

    if (!paymentOrder) {
      throw new AppError(
        500,
        "PAYMENT_ORDER_CREATION_FAILED",
        "Unable to initialize payment order",
      );
    }

    // Step 6: Verify local payment order integrity
    if (
      paymentOrder.userId.toString() !==
        booking.userId.toString() ||
      paymentOrder.amountInPaise !==
        booking.amountInPaise ||
      paymentOrder.currency !== booking.currency ||
      paymentOrder.provider !== PaymentProvider.RAZORPAY
    ) {
      throw new AppError(
        409,
        "PAYMENT_ORDER_CONFLICT",
        "Payment order requires reconciliation",
      );
    }

    // Step 7: Prevent payment for an already paid order
    if (paymentOrder.status === PaymentOrderStatus.PAID) {
      throw new AppError(
        409,
        "PAYMENT_ALREADY_COMPLETED",
        "Payment has already been completed",
      );
    }

    let gatewayOrder: GatewayOrder;

    // Step 8: Reuse an existing Razorpay order
    if (paymentOrder.razorpayOrderId) {
      gatewayOrder = await RazorpayService.fetchOrder(
        paymentOrder.razorpayOrderId,
      );

      if (
        gatewayOrder.id !== paymentOrder.razorpayOrderId
      ) {
        throw new AppError(
          502,
          "PAYMENT_ORDER_MISMATCH",
          "Payment order ID could not be verified",
        );
      }
    }

    // Step 9: Create the Razorpay order once
    else if (createdLocally) {
      gatewayOrder = await RazorpayService.createOrder({
        amountInPaise: paymentOrder.amountInPaise,

        receipt: paymentOrder.receipt,
      });
    }

    // Step 10: Recover an uncertain payment order
    else {
      const orderAge =
        Date.now() - paymentOrder.createdAt.getTime();

      // Another request may still be creating the order
      if (orderAge < 30000) {
        throw new AppError(
          409,
          "PAYMENT_ORDER_IN_PROGRESS",
          "Payment order is being created. Please try again shortly.",
        );
      }

      const recoveredOrder =
        await RazorpayService.findOrderByReceipt(
          paymentOrder.receipt,
        );

      if (!recoveredOrder) {
        throw new AppError(
          503,
          "PAYMENT_RECONCILIATION_REQUIRED",
          "Payment order creation could not be confirmed",
        );
      }

      gatewayOrder = recoveredOrder;
    }

    // Step 11: Check amount, currency and receipt
    this.validateGatewayOrder(
      gatewayOrder,
      paymentOrder.receipt,
      paymentOrder.amountInPaise,
    );

    // Step 12: Persist the Razorpay order ID
    if (!paymentOrder.razorpayOrderId) {
      const updatedOrder =
        await PaymentOrderModel.findOneAndUpdate(
          {
            _id: paymentOrder._id,

            status: PaymentOrderStatus.PENDING,

            razorpayOrderId: {
              $exists: false,
            },
          },
          {
            $set: {
              razorpayOrderId: gatewayOrder.id,

              status:
                gatewayOrder.status === "created"
                  ? PaymentOrderStatus.CREATED
                  : PaymentOrderStatus.ATTEMPTED,
            },
          },
          {
            returnDocument: "after",
            runValidators: true,
          },
        );

      if (!updatedOrder) {
        const currentOrder =
          await PaymentOrderModel.findById(
            paymentOrder._id,
          );

        if (
          !currentOrder ||
          currentOrder.razorpayOrderId !== gatewayOrder.id ||
          currentOrder.status === PaymentOrderStatus.PAID
        ) {
          throw new AppError(
            409,
            "PAYMENT_ORDER_CONFLICT",
            "Payment order status has changed",
          );
        }

        paymentOrder = currentOrder;
      } else {
        paymentOrder = updatedOrder;
      }
    }

    // Step 13: Never offer checkout for an already paid order
    if (
      gatewayOrder.status === "paid" ||
      Number(gatewayOrder.amount_paid) > 0
    ) {
      throw new AppError(
        409,
        "PAYMENT_RECONCILIATION_REQUIRED",
        "Payment received. Confirmation is pending.",
      );
    }

    if (
      gatewayOrder.status !== "created" &&
      gatewayOrder.status !== "attempted"
    ) {
      throw new AppError(
        409,
        "PAYMENT_ORDER_UNAVAILABLE",
        "Payment order is unavailable for checkout",
      );
    }

    // Step 14: Check earlier payment attempts
    if (gatewayOrder.status === "attempted") {
      const payments =
        await RazorpayService.fetchOrderPayments(
          gatewayOrder.id,
        );

      if (
        payments.items.length === 0 ||
        payments.items.some(
          (payment) => payment.status !== "failed",
        )
      ) {
        throw new AppError(
          409,
          "PAYMENT_RECONCILIATION_REQUIRED",
          "A previous payment attempt requires verification",
        );
      }

      await PaymentOrderModel.updateOne(
        {
          _id: paymentOrder._id,
          status: PaymentOrderStatus.CREATED,
        },
        {
          $set: {
            status: PaymentOrderStatus.ATTEMPTED,
          },
        },
      );
    }

    // Step 15: Recheck booking after gateway communication
    const currentBooking =
      await BookingService.getBookingForPayment(
        bookingId,
        userId,
      );

    // Step 16: Return checkout-safe information
    return {
      created: createdLocally,

      order: {
        bookingId: currentBooking._id,

        bookingReference:
          currentBooking.bookingReference,

        paymentOrderId: paymentOrder._id,

        razorpayOrderId: gatewayOrder.id,

        razorpayKeyId: env.RAZORPAY_KEY_ID,

        amountInPaise: paymentOrder.amountInPaise,

        currency: paymentOrder.currency,

        expiresAt: currentBooking.expiresAt,
      },
    };
  }
}

export default new PaymentService();