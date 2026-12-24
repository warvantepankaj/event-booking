import mongoose from "mongoose";

import { AppError } from "../../../errors/AppError.js";

import BookingService from "../../bookings/services/booking.service.js";

import { BookingModel } from "../../bookings/models/booking.model.js";

import {
  BookingStatus,
  BookingType,
} from "../../bookings/booking.types.js";

import { PaymentOrderModel } from "../models/paymentOrder.model.js";

import { PaymentModel } from "../models/payment.model.js";

import {
  PaymentOrderStatus,
  PaymentStatus,
  PaymentProvider,
} from "../payment.types.js";

import type {
  VerifyPaymentRequest,
} from "../payment.validation.js";

import RazorpayService from "./razorpay.service.js";

class PaymentVerificationService {
  // Verify payment details with Razorpay
  private async verifyGatewayPayment(
    userId: string,
    data: VerifyPaymentRequest["body"],
  ) {
    const {
      bookingId,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    } = data;

    // Verify order ownership and booking association
    const paymentOrder = await PaymentOrderModel.findOne({
      bookingId,
      userId,
      razorpayOrderId,
      provider: PaymentProvider.RAZORPAY,
    });

    if (!paymentOrder || !paymentOrder.razorpayOrderId) {
      throw new AppError(
        404,
        "PAYMENT_ORDER_NOT_FOUND",
        "Payment order not found",
      );
    }

    // Verify signature using the stored order ID
    const isValidSignature =
      RazorpayService.verifyPaymentSignature({
        razorpayOrderId: paymentOrder.razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature,
      });

    if (!isValidSignature) {
      throw new AppError(
        400,
        "INVALID_PAYMENT_SIGNATURE",
        "Payment signature verification failed",
      );
    }

    // Fetch payment and order from Razorpay
    const [gatewayPayment, gatewayOrder] =
      await Promise.all([
        RazorpayService.fetchPayment(razorpayPaymentId),

        RazorpayService.fetchOrder(
          paymentOrder.razorpayOrderId,
        ),
      ]);

    // Verify payment identity
    if (
      gatewayPayment.id !== razorpayPaymentId ||
      gatewayPayment.order_id !== paymentOrder.razorpayOrderId ||
      gatewayOrder.id !== paymentOrder.razorpayOrderId ||
      gatewayOrder.receipt !== paymentOrder.receipt
    ) {
      throw new AppError(
        409,
        "PAYMENT_ORDER_MISMATCH",
        "Payment order details do not match",
      );
    }

    // Verify amount
    if (
      Number(gatewayPayment.amount) !==
        paymentOrder.amountInPaise ||
      Number(gatewayOrder.amount) !==
        paymentOrder.amountInPaise
    ) {
      throw new AppError(
        409,
        "PAYMENT_AMOUNT_MISMATCH",
        "Payment amount does not match the order",
      );
    }

    // Verify currency
    if (
      gatewayPayment.currency !== paymentOrder.currency ||
      gatewayOrder.currency !== paymentOrder.currency
    ) {
      throw new AppError(
        409,
        "PAYMENT_CURRENCY_MISMATCH",
        "Payment currency does not match the order",
      );
    }

    // Verify captured payment
    if (
      gatewayPayment.status !== "captured" ||
      gatewayPayment.captured !== true
    ) {
      throw new AppError(
        409,
        "PAYMENT_NOT_CAPTURED",
        "Payment has not been captured",
      );
    }

    // Verify fully paid order
    if (
      gatewayOrder.status !== "paid" ||
      Number(gatewayOrder.amount_paid) !==
        paymentOrder.amountInPaise ||
      Number(gatewayOrder.amount_due) !== 0
    ) {
      throw new AppError(
        409,
        "PAYMENT_ORDER_NOT_PAID",
        "Payment order has not been fully paid",
      );
    }

    // Reject refunded payments
    if (Number(gatewayPayment.amount_refunded) !== 0) {
      throw new AppError(
        409,
        "PAYMENT_ALREADY_REFUNDED",
        "Payment has been partially or fully refunded",
      );
    }

    return {
      paymentOrder,
      gatewayPayment,
    };
  }

  // Verify payment and confirm booking
  async verifyPayment(
    userId: string,
    data: VerifyPaymentRequest["body"],
  ) {
    // Step 1: Verify with Razorpay outside the transaction
    const { paymentOrder, gatewayPayment } =
      await this.verifyGatewayPayment(userId, data);

    // Step 2: Start MongoDB transaction
    return mongoose.connection.transaction(
      async (session) => {
        // Lock the order against concurrent verification
        const currentOrder =
          await PaymentOrderModel.findOneAndUpdate(
            {
              _id: paymentOrder._id,
              userId,
              bookingId: data.bookingId,
              razorpayOrderId: data.razorpayOrderId,
              provider: PaymentProvider.RAZORPAY,
              amountInPaise: paymentOrder.amountInPaise,
              currency: paymentOrder.currency,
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

        if (!currentOrder) {
          throw new AppError(
            409,
            "PAYMENT_ORDER_CONFLICT",
            "Payment order has changed",
          );
        }

        // Step 3: Fetch associated booking
        const booking = await BookingModel.findOne({
          _id: currentOrder.bookingId,
          userId: currentOrder.userId,
          bookingType: BookingType.PAID,
          amountInPaise: currentOrder.amountInPaise,
          currency: currentOrder.currency,
        }).session(session);

        if (!booking) {
          throw new AppError(
            409,
            "BOOKING_PAYMENT_MISMATCH",
            "Booking requires payment reconciliation",
          );
        }

        // Step 4: Check existing payment
        let payment = await PaymentModel.findOne({
          razorpayPaymentId: gatewayPayment.id,
        }).session(session);

        if (payment) {
          if (
            !payment.paymentOrderId.equals(currentOrder._id) ||
            payment.amountInPaise !== currentOrder.amountInPaise ||
            payment.currency !== currentOrder.currency
          ) {
            throw new AppError(
              409,
              "PAYMENT_CONFLICT",
              "Payment belongs to a different order",
            );
          }

          // Never overwrite a refunded payment
          if (
            payment.status === PaymentStatus.REFUNDED ||
            payment.amountRefundedInPaise > 0
          ) {
            throw new AppError(
              409,
              "PAYMENT_ALREADY_REFUNDED",
              "Payment has already been refunded",
            );
          }

          // Idempotent successful verification
          if (
            payment.status === PaymentStatus.CAPTURED &&
            currentOrder.status === PaymentOrderStatus.PAID &&
            booking.status === BookingStatus.CONFIRMED &&
            !payment.requiresReconciliation
          ) {
            return {
              bookingId: booking._id,
              bookingReference: booking.bookingReference,
              bookingStatus: booking.status,
              paymentId: payment._id,
              paymentStatus: payment.status,
              amountInPaise: payment.amountInPaise,
              currency: payment.currency,
              alreadyVerified: true,
              requiresReconciliation: false,
            };
          }
        }

        // Step 5: Detect another captured payment
        const otherCapturedPayment =
          await PaymentModel.exists({
            paymentOrderId: currentOrder._id,
            status: PaymentStatus.CAPTURED,
            razorpayPaymentId: {
              $ne: gatewayPayment.id,
            },
          }).session(session);

        // Step 6: Create or update the payment record
        if (!payment) {
          payment = new PaymentModel({
            paymentOrderId: currentOrder._id,

            razorpayPaymentId: gatewayPayment.id,

            amountInPaise: currentOrder.amountInPaise,

            currency: currentOrder.currency,

            status: PaymentStatus.CAPTURED,

            method: gatewayPayment.method,

            amountRefundedInPaise: 0,
          });
        }

        payment.status = PaymentStatus.CAPTURED;

        payment.method = gatewayPayment.method;

        // Time at which our server observed capture
        payment.capturedAt ??= new Date();

        payment.requiresReconciliation =
          payment.requiresReconciliation ||
          Boolean(otherCapturedPayment);

        await payment.save({ session });

        // Step 7: Mark payment order as paid
        if (currentOrder.status !== PaymentOrderStatus.PAID) {
          currentOrder.status = PaymentOrderStatus.PAID;

          await currentOrder.save({ session });
        }

        // Step 8: Handle expired or cancelled bookings
        const bookingExpired =
          booking.status === BookingStatus.EXPIRED ||
          (
            booking.status === BookingStatus.PENDING_PAYMENT &&
            (
              !booking.expiresAt ||
              booking.expiresAt.getTime() <= Date.now()
            )
          );

        if (
          bookingExpired ||
          booking.status === BookingStatus.CANCELLED ||
          payment.requiresReconciliation
        ) {
          payment.requiresReconciliation = true;

          await payment.save({ session });

          return {
            bookingId: booking._id,
            bookingReference: booking.bookingReference,
            bookingStatus: booking.status,
            paymentId: payment._id,
            paymentStatus: payment.status,
            amountInPaise: payment.amountInPaise,
            currency: payment.currency,
            alreadyVerified: false,
            requiresReconciliation: true,
          };
        }

        // Step 9: Confirm booking using existing service
        try {
          const confirmedBooking =
            await BookingService.confirmBooking(
              booking._id.toString(),
              payment._id.toString(),
              session,
            );

          return {
            bookingId: confirmedBooking._id,

            bookingReference:
              confirmedBooking.bookingReference,

            bookingStatus: confirmedBooking.status,

            paymentId: payment._id,

            paymentStatus: payment.status,

            amountInPaise: payment.amountInPaise,

            currency: payment.currency,

            alreadyVerified: false,

            requiresReconciliation: false,
          };
        } catch (error) {
          // Booking may expire during confirmation
          if (
            error instanceof AppError &&
            error.code === "BOOKING_CONFIRMATION_CONFLICT"
          ) {
            payment.requiresReconciliation = true;

            await payment.save({ session });

            return {
              bookingId: booking._id,
              bookingReference: booking.bookingReference,
              bookingStatus: booking.status,
              paymentId: payment._id,
              paymentStatus: payment.status,
              amountInPaise: payment.amountInPaise,
              currency: payment.currency,
              alreadyVerified: false,
              requiresReconciliation: true,
            };
          }

          throw error;
        }
      },
    );
  }
}

export default new PaymentVerificationService();