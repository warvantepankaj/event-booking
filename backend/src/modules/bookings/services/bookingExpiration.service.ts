import mongoose from "mongoose";

import { BookingModel } from "../models/booking.model.js";

import {
  BookingStatus,
  BookingType,
} from "../booking.types.js";

import { PaymentOrderModel } from
  "../../payments/models/paymentOrder.model.js";

import { PaymentOrderStatus } from
  "../../payments/payment.types.js";

import SeatReservationService from
  "./seatReservation.service.js";

class BookingExpirationService {

  // Expire one pending booking
  async expireBooking(bookingId: string) {
    return mongoose.connection.transaction(
      async (session) => {
        const now = new Date();

        // Do not expire a locally verified paid order
        const paidOrder = await PaymentOrderModel
          .exists({
            bookingId,
            status: PaymentOrderStatus.PAID,
          })
          .session(session);

        if (paidOrder) {
          return "RECONCILIATION_REQUIRED" as const;
        }

        // Atomically transition pending booking to expired
        const booking = await BookingModel.findOneAndUpdate(
          {
            _id: bookingId,

            bookingType: BookingType.PAID,

            status: BookingStatus.PENDING_PAYMENT,

            expiresAt: {
              $lte: now,
            },
          },
          {
            $set: {
              status: BookingStatus.EXPIRED,
            },
          },
          {
            returnDocument: "after",
            runValidators: true,
            session,
          }
        );

        // Already confirmed, cancelled or expired
        if (!booking) {
          return "SKIPPED" as const;
        }

        // Release reserved seats
        await SeatReservationService.releaseSeats(
          booking.eventId.toString(),
          booking.quantity,
          session
        );

        return "EXPIRED" as const;
      }
    );
  }

  // Find and process expired bookings
  async processExpiredBookings() {
    const now = new Date();

    const expiredBookings = BookingModel.find({
      bookingType: BookingType.PAID,

      status: BookingStatus.PENDING_PAYMENT,

      expiresAt: {
        $lte: now,
      },
    })
      .select("_id")
      .sort({ expiresAt: 1 })
      .lean()
      .cursor({ batchSize: 100 });

    let expiredCount = 0;
    let failedCount = 0;
    let reconciliationCount = 0;

    for await (const booking of expiredBookings) {
      try {
        const result = await this.expireBooking(
          booking._id.toString()
        );

        if (result === "EXPIRED") {
          expiredCount++;
        }

        if (result === "RECONCILIATION_REQUIRED") {
          reconciliationCount++;

          console.warn(
            "Booking requires payment reconciliation",
            {
              bookingId: booking._id.toString(),
            }
          );
        }

      } catch (error) {
        failedCount++;

        console.error("Booking expiration failed", {
          bookingId: booking._id.toString(),

          errorName:
            error instanceof Error
              ? error.name
              : "UnknownError",
        });
      }
    }

    return {
      expiredCount,
      failedCount,
      reconciliationCount,
    };
  }
}

export default new BookingExpirationService();