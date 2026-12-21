import type { ClientSession } from "mongoose";

import { AppError } from "../../../errors/AppError.js";

import Event from "../../events/event.modal.js";

import {
  EventStatus,
} from "../../events/event.types.js";

class SeatReservationService {

  // Reserve event seats
  async reserveSeats(
    eventId: string,
    quantity: number,
    session: ClientSession
  ) {
    if (
      !Number.isSafeInteger(quantity) ||
      quantity < 1 ||
      quantity > 10
    ) {
      throw new AppError(
        400,
        "INVALID_QUANTITY",
        "Invalid seat reservation quantity"
      );
    }

    const event = await Event.findOneAndUpdate(
      {
        _id: eventId,

        status: EventStatus.PUBLISHED,

        startAt: {
          $gt: new Date(),
        },

        reservedSeats: {
          $gte: 0,
        },

        $expr: {
          $lte: [
            {
              $add: [
                "$reservedSeats",
                quantity,
              ],
            },
            "$capacity",
          ],
        },
      },

      {
        $inc: {
          reservedSeats: quantity,
        },
      },

      {
        returnDocument: "after",
        session,
      }
    );

    if (!event) {
      throw new AppError(
        409,
        "SEAT_RESERVATION_FAILED",
        "Event is unavailable or insufficient seats remain"
      );
    }

    return event;
  }

  // Release previously reserved seats
  async releaseSeats(
    eventId: string,
    quantity: number,
    session: ClientSession
  ) {
    if (
      !Number.isSafeInteger(quantity) ||
      quantity < 1
    ) {
      throw new AppError(
        400,
        "INVALID_QUANTITY",
        "Invalid seat release quantity"
      );
    }

    const event = await Event.findOneAndUpdate(
      {
        _id: eventId,

        reservedSeats: {
          $gte: quantity,
        },
      },

      {
        $inc: {
          reservedSeats: -quantity,
        },
      },

      {
        returnDocument: "after",
        session,
      }
    );

    if (!event) {
      throw new AppError(
        409,
        "SEAT_RELEASE_FAILED",
        "Unable to release reserved seats"
      );
    }

    return event;
  }
}

export default new SeatReservationService();