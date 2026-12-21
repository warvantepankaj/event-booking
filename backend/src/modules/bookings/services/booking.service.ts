import mongoose from "mongoose";

import type { ClientSession } from "mongoose";

import { env } from "../../../config/env.js";

import { AppError } from "../../../errors/AppError.js";

import { BookingModel } from "../models/booking.model.js";

import {
  BookingStatus,
  BookingType,
  BookingCurrency,
} from "../booking.types.js";

import type { CreateBookingDTO } from "../booking.types.js";

import BookingEligibilityService from "./bookingEligibility.service.js";

import SeatReservationService from "./seatReservation.service.js";

import { generateBookingReference } from "../utils/bookingReference.js";

import { PaymentOrderModel } from "../../payments/models/paymentOrder.model.js";

import { PaymentModel } from "../../payments/models/payment.model.js";

import {
  PaymentOrderStatus,
  PaymentStatus,
} from "../../payments/payment.types.js";
import Event from "../../events/event.modal.js";

import type {
  BookingFilters,
  BookingPaginationOptions,
} from "../booking.types.js";
class BookingService {
  // Create free or paid booking
  async createBooking(userId: string, data: CreateBookingDTO) {
    const { eventId, quantity } = data;

    const maxAttempts = 3;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await mongoose.connection.transaction(async (session) => {
          // Step 1: Check eligibility
          const { event, unitPriceInPaise, amountInPaise } =
            await BookingEligibilityService.checkEligibility(
              userId,
              eventId,
              quantity,
              session,
            );

          // Step 2: Reserve seats
          await SeatReservationService.reserveSeats(eventId, quantity, session);

          // Step 3: Generate booking reference
          const bookingReference = generateBookingReference();

          // Step 4: Determine booking type
          const isFree = amountInPaise === 0;

          const now = new Date();

          // Step 5: Calculate payment deadline
          const expiresAt = isFree
            ? undefined
            : new Date(
                Math.min(
                  now.getTime() + env.BOOKING_EXPIRY_MINUTES * 60 * 1000,
                  event.startAt.getTime(),
                ),
              );

          if (expiresAt && expiresAt.getTime() <= now.getTime()) {
            throw new AppError(
              409,
              "EVENT_ALREADY_STARTED",
              "This event is no longer available for booking",
            );
          }

          // Step 6: Create booking document
          const booking = new BookingModel({
            userId,
            eventId,
            bookingReference,

            bookingType: isFree ? BookingType.FREE : BookingType.PAID,

            quantity,
            unitPriceInPaise,
            amountInPaise,

            currency: BookingCurrency.INR,

            status: isFree
              ? BookingStatus.CONFIRMED
              : BookingStatus.PENDING_PAYMENT,

            ...(isFree ? { confirmedAt: now } : { expiresAt }),
          });

          // Step 7: Save inside transaction
          await booking.save({ session });

          return booking.toObject();
        });
      } catch (error) {
        if (
          error instanceof mongoose.mongo.MongoServerError &&
          error.code === 11000
        ) {
          const keyPattern = error.keyPattern;

          // Retry booking reference collision
          if (keyPattern?.bookingReference) {
            if (attempt < maxAttempts) {
              continue;
            }

            throw new AppError(
              500,
              "BOOKING_REFERENCE_GENERATION_FAILED",
              "Unable to generate a booking reference",
            );
          }

          // Duplicate active booking
          if (keyPattern?.userId && keyPattern?.eventId) {
            throw new AppError(
              409,
              "ALREADY_BOOKED",
              "You already have an active booking for this event",
            );
          }
        }

        throw error;
      }
    }

    throw new AppError(
      500,
      "BOOKING_CREATION_FAILED",
      "Unable to create booking",
    );
  }

  // Fetch an eligible booking for payment
  async getBookingForPayment(bookingId: string, userId: string) {
    const booking = await BookingModel.findOne({
      _id: bookingId,
      userId,
    });

    if (!booking) {
      throw new AppError(404, "BOOKING_NOT_FOUND", "Booking not found");
    }

    if (booking.bookingType !== BookingType.PAID) {
      throw new AppError(
        409,
        "PAYMENT_NOT_REQUIRED",
        "Free bookings do not require payment",
      );
    }

    if (booking.status === BookingStatus.CONFIRMED) {
      throw new AppError(
        409,
        "BOOKING_ALREADY_CONFIRMED",
        "Booking has already been confirmed",
      );
    }

    if (booking.status === BookingStatus.CANCELLED) {
      throw new AppError(
        409,
        "BOOKING_CANCELLED",
        "This booking has been cancelled",
      );
    }

    if (
      booking.status === BookingStatus.EXPIRED ||
      !booking.expiresAt ||
      booking.expiresAt.getTime() <= Date.now()
    ) {
      throw new AppError(
        409,
        "BOOKING_EXPIRED",
        "Booking payment window has expired",
      );
    }

    if (booking.status !== BookingStatus.PENDING_PAYMENT) {
      throw new AppError(
        409,
        "INVALID_BOOKING_STATUS",
        "Booking is not eligible for payment",
      );
    }

    return booking;
  }

  // Confirm a booking after verified payment
  async confirmBooking(
    bookingId: string,
    paymentId: string,
    session: ClientSession,
  ) {
    if (!session.inTransaction()) {
      throw new AppError(
        500,
        "TRANSACTION_REQUIRED",
        "Booking confirmation requires a transaction",
      );
    }

    const booking = await BookingModel.findById(bookingId).session(session);

    if (!booking) {
      throw new AppError(404, "BOOKING_NOT_FOUND", "Booking not found");
    }

    if (booking.bookingType !== BookingType.PAID) {
      throw new AppError(
        409,
        "PAYMENT_NOT_REQUIRED",
        "Free bookings do not require payment confirmation",
      );
    }

    // Check the verified local payment order
    // Check the verified local payment order
    const paymentOrder = await PaymentOrderModel.findOne({
      bookingId: booking._id,
      userId: booking.userId,
      amountInPaise: booking.amountInPaise,
      currency: booking.currency,
      status: PaymentOrderStatus.PAID,
    })
      .session(session)
      .exec();

    if (!paymentOrder) {
      throw new AppError(
        409,
        "PAYMENT_ORDER_NOT_VERIFIED",
        "A verified paid order is required",
      );
    }

    // Check the captured payment
    const payment = await PaymentModel.findOne({
      _id: paymentId,
      paymentOrderId: paymentOrder._id,
      amountInPaise: booking.amountInPaise,
      currency: booking.currency,
      status: PaymentStatus.CAPTURED,
      amountRefundedInPaise: 0,
    })
      .session(session)
      .exec();

    if (!payment) {
      throw new AppError(
        409,
        "PAYMENT_NOT_VERIFIED",
        "A verified captured payment is required",
      );
    }

    // Idempotent confirmation
    if (booking.status === BookingStatus.CONFIRMED) {
      return booking;
    }

    const now = new Date();

    const confirmedBooking = await BookingModel.findOneAndUpdate(
      {
        _id: bookingId,
        bookingType: BookingType.PAID,
        status: BookingStatus.PENDING_PAYMENT,

        expiresAt: {
          $gt: now,
        },
      },
      {
        $set: {
          status: BookingStatus.CONFIRMED,
          confirmedAt: now,
        },

        $unset: {
          expiresAt: 1,
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
        session,
      },
    );

    if (!confirmedBooking) {
      throw new AppError(
        409,
        "BOOKING_CONFIRMATION_CONFLICT",
        "Booking has expired or is no longer eligible for confirmation",
      );
    }

    return confirmedBooking;
  }

  // Get authenticated customer's bookings
  async getMyBookings(
    userId: string,
    filters: BookingFilters,
    pagination: BookingPaginationOptions,
  ) {
    const { page, limit } = pagination;

    const skip = (page - 1) * limit;

    const query = {
      userId,

      ...(filters.status && {
        status: filters.status,
      }),

      ...(filters.bookingType && {
        bookingType: filters.bookingType,
      }),
    };

    const [bookings, total] = await Promise.all([
      BookingModel.find(query)
        .populate({
          path: "eventId",
          select: [
            "title",
            "category",
            "coverImageUrl",
            "startAt",
            "endAt",
            "mode",
            "venue",
            "status",
          ].join(" "),
        })
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      BookingModel.countDocuments(query),
    ]);

    return {
      bookings,

      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Get authenticated customer's booking details
  async getBookingById(bookingId: string, userId: string) {
    const booking = await BookingModel.findOne({
      _id: bookingId,
      userId,
    })
      .populate({
        path: "eventId",
        select: [
          "title",
          "description",
          "category",
          "coverImageUrl",
          "startAt",
          "endAt",
          "mode",
          "venue",
          "status",
        ].join(" "),
      })
      .lean();

    if (!booking) {
      throw new AppError(404, "BOOKING_NOT_FOUND", "Booking not found");
    }

    return booking;
  }

  // Cancel an eligible booking
async cancelBooking(
  bookingId: string,
  userId: string,
  reason?: string
) {
  return mongoose.connection.transaction(
    async (session) => {

      // Find booking owned by customer
      const booking = await BookingModel.findOne({
        _id: bookingId,
        userId,
      }).session(session);

      if (!booking) {
        throw new AppError(
          404,
          "BOOKING_NOT_FOUND",
          "Booking not found"
        );
      }

      // Prevent duplicate cancellation
      if (booking.status === BookingStatus.CANCELLED) {
        throw new AppError(
          409,
          "BOOKING_ALREADY_CANCELLED",
          "Booking has already been cancelled"
        );
      }

      // Prevent cancelling expired bookings
      if (
        booking.status === BookingStatus.EXPIRED ||
        (
          booking.status === BookingStatus.PENDING_PAYMENT &&
          (
            !booking.expiresAt ||
            booking.expiresAt.getTime() <= Date.now()
          )
        )
      ) {
        throw new AppError(
          409,
          "BOOKING_EXPIRED",
          "Booking has already expired"
        );
      }

      // Check event existence
      const event = await Event.findById(
        booking.eventId
      ).session(session);

      if (!event) {
        throw new AppError(
          404,
          "EVENT_NOT_FOUND",
          "Event not found"
        );
      }

      // Prevent cancellation after event starts
      if (event.startAt.getTime() <= Date.now()) {
        throw new AppError(
          409,
          "CANCELLATION_CLOSED",
          "Cannot cancel after the event has started"
        );
      }

      // Paid bookings require payment checks
      if (booking.bookingType === BookingType.PAID) {

        if (booking.status === BookingStatus.CONFIRMED) {
          throw new AppError(
            409,
            "REFUND_REQUIRED",
            "Paid booking cancellation requires refund processing"
          );
        }

        const paymentOrder = await PaymentOrderModel
          .exists({
            bookingId: booking._id,
          })
          .session(session);

        if (paymentOrder) {
          throw new AppError(
            409,
            "PAYMENT_RECONCILIATION_REQUIRED",
            "Payment status must be checked before cancellation"
          );
        }
      }

      const now = new Date();

      // Conditionally update booking status
      const cancelledBooking =
        await BookingModel.findOneAndUpdate(
          {
            _id: bookingId,
            userId,

            $or: [
              {
                bookingType: BookingType.FREE,
                status: BookingStatus.CONFIRMED,
              },

              {
                bookingType: BookingType.PAID,
                status: BookingStatus.PENDING_PAYMENT,

                expiresAt: {
                  $gt: now,
                },
              },
            ],
          },
          {
            $set: {
              status: BookingStatus.CANCELLED,
              cancelledAt: now,

              ...(reason && {
                cancellationReason: reason,
              }),
            },

            $unset: {
              expiresAt: 1,
            },
          },
          {
            returnDocument: "after",
            runValidators: true,
            session,
          }
        );

      if (!cancelledBooking) {
        throw new AppError(
          409,
          "BOOKING_CANCELLATION_CONFLICT",
          "Booking status has changed. Please refresh."
        );
      }

      // Release seats only after cancellation succeeds
      await SeatReservationService.releaseSeats(
        cancelledBooking.eventId.toString(),
        cancelledBooking.quantity,
        session
      );

      return cancelledBooking.toObject();
    }
  );
}
}

export default new BookingService();
