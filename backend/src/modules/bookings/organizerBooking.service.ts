import type { Types } from "mongoose";

import Event from "../events/event.modal.js";

import { BookingModel } from "./models/booking.model.js";

import { AppError } from "../../errors/AppError.js";

import type { UserRole } from "../users/user.types.js";

import { BookingStatus } from "./booking.types.js";

import type {
  OrganizerBookingsRequest,
  EventAttendeesRequest,
} from "./organizerBooking.validation.js";

interface BookingCustomer {
  _id: Types.ObjectId;
  name: string;
}

interface BookingSummary {
  _id: BookingStatus;
  bookingCount: number;
  seatCount: number;
}

class OrganizerBookingService {
  // Verify event existence and ownership
  private async verifyEventAccess(
    eventId: string,
    userId: string,
    role: UserRole,
  ) {
    if (role !== "ORGANIZER" && role !== "ADMIN") {
      throw new AppError(
        403,
        "FORBIDDEN",
        "You do not have permission to access event bookings",
      );
    }

    const event = await Event.findById(eventId)
      .select("_id title createdBy capacity reservedSeats")
      .lean();

    if (!event) {
      throw new AppError(
        404,
        "EVENT_NOT_FOUND",
        "Event not found",
      );
    }

    if (
      role !== "ADMIN" &&
      event.createdBy.toString() !== userId
    ) {
      throw new AppError(
        403,
        "EVENT_ACCESS_DENIED",
        "You can only access bookings for your own events",
      );
    }

    return event;
  }

  // Get all bookings for an event
  async getEventBookings(
    eventId: string,
    userId: string,
    role: UserRole,
    query: OrganizerBookingsRequest["query"],
  ) {
    const event = await this.verifyEventAccess(
      eventId,
      userId,
      role,
    );

    const { page, limit, status } = query;

    const skip = (page - 1) * limit;

    const filter = {
      eventId: event._id,
      ...(status && { status }),
    };

    const [bookings, total] = await Promise.all([
      BookingModel.find(filter)
        .select(
          "bookingReference quantity bookingType " +
            "amountInPaise currency status createdAt",
        )
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      BookingModel.countDocuments(filter),
    ]);

    return {
      event: {
        id: event._id,
        title: event.title,
      },

      bookings,

      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPreviousPage: page > 1,
      },
    };
  }

  // Get confirmed booking holders
  async getEventAttendees(
    eventId: string,
    userId: string,
    role: UserRole,
    query: EventAttendeesRequest["query"],
  ) {
    const event = await this.verifyEventAccess(
      eventId,
      userId,
      role,
    );

    const { page, limit } = query;

    const skip = (page - 1) * limit;

    const filter = {
      eventId: event._id,
      status: BookingStatus.CONFIRMED,
    };

    const [bookings, total] = await Promise.all([
      BookingModel.find(filter)
        .select("bookingReference userId quantity createdAt")
        .populate<{ userId: BookingCustomer | null }>({
          path: "userId",
          select: "name",
        })
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      BookingModel.countDocuments(filter),
    ]);

    const attendees = bookings.map((booking) => ({
      bookingReference: booking.bookingReference,

      name: booking.userId?.name ?? "Deleted user",

      quantity: booking.quantity,

      bookedAt: booking.createdAt,
    }));

    return {
      event: {
        id: event._id,
        title: event.title,
      },

      attendees,

      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPreviousPage: page > 1,
      },
    };
  }

  // Get booking statistics
  async getBookingStatistics(
    eventId: string,
    userId: string,
    role: UserRole,
  ) {
    const event = await this.verifyEventAccess(
      eventId,
      userId,
      role,
    );

    const statistics =
      await BookingModel.aggregate<BookingSummary>([
        {
          $match: {
            eventId: event._id,
          },
        },

        {
          $group: {
            _id: "$status",

            bookingCount: {
              $sum: 1,
            },

            seatCount: {
              $sum: "$quantity",
            },
          },
        },
      ]);

    const summary = new Map<BookingStatus, BookingSummary>(
      statistics.map((item) => [item._id, item]),
    );

    const confirmed = summary.get(
      BookingStatus.CONFIRMED,
    );

    const pending = summary.get(
      BookingStatus.PENDING_PAYMENT,
    );

    const cancelled = summary.get(
      BookingStatus.CANCELLED,
    );

    const expired = summary.get(
      BookingStatus.EXPIRED,
    );

    const confirmedSeats = confirmed?.seatCount ?? 0;

    const pendingSeats = pending?.seatCount ?? 0;

    const availableSeats =
      event.capacity - event.reservedSeats;

    const occupancyPercentage =
      event.capacity > 0
        ? Number(
            (
              (event.reservedSeats / event.capacity) *
              100
            ).toFixed(2),
          )
        : 0;

    return {
      eventId: event._id,

      eventTitle: event.title,

      capacity: event.capacity,

      reservedSeats: event.reservedSeats,

      availableSeats,

      confirmedSeats,

      pendingSeats,

      confirmedBookings: confirmed?.bookingCount ?? 0,

      pendingBookings: pending?.bookingCount ?? 0,

      cancelledBookings: cancelled?.bookingCount ?? 0,

      expiredBookings: expired?.bookingCount ?? 0,

      occupancyPercentage,
    };
  }
}

export default new OrganizerBookingService();