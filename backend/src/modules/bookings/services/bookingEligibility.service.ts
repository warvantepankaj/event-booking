import type { ClientSession } from "mongoose";

import { AppError } from "../../../errors/AppError.js";

import Event from "../../events/event.modal.js";

import {
  EventStatus,
} from "../../events/event.types.js";

import {
  BookingModel,
} from "../models/booking.model.js";

import {
  BookingCurrency,
  BookingStatus,
} from "../booking.types.js";

class BookingEligibilityService {

  async checkEligibility(
    userId: string,
    eventId: string,
    quantity: number,
    session: ClientSession
  ) {
    // Validate quantity
    if (
      !Number.isSafeInteger(quantity) ||
      quantity < 1 ||
      quantity > 10
    ) {
      throw new AppError(
        400,
        "INVALID_QUANTITY",
        "Booking quantity must be between 1 and 10"
      );
    }

    // Find event
    const event = await Event
      .findById(eventId)
      .session(session);

    if (!event) {
      throw new AppError(
        404,
        "EVENT_NOT_FOUND",
        "Event not found"
      );
    }

    // Check event publication status
    if (event.status !== EventStatus.PUBLISHED) {
      throw new AppError(
        409,
        "EVENT_NOT_BOOKABLE",
        "This event is not available for booking"
      );
    }

    // Check event start time
    if (event.startAt.getTime() <= Date.now()) {
      throw new AppError(
        409,
        "EVENT_ALREADY_STARTED",
        "Booking is closed for this event"
      );
    }

    // Prevent booking own event
    if (event.createdBy.toString() === userId) {
      throw new AppError(
        403,
        "SELF_BOOKING_NOT_ALLOWED",
        "You cannot book your own event"
      );
    }

    // Check existing active booking
    const existingBooking = await BookingModel
      .findOne({
        userId,
        eventId,

        status: {
          $in: [
            BookingStatus.PENDING_PAYMENT,
            BookingStatus.CONFIRMED,
          ],
        },
      })
      .session(session);

    if (existingBooking) {
      throw new AppError(
        409,
        "ALREADY_BOOKED",
        "You already have an active booking for this event"
      );
    }

    // Validate event capacity configuration
    if (
      !Number.isSafeInteger(event.capacity) ||
      event.capacity < 1 ||
      !Number.isSafeInteger(event.reservedSeats) ||
      event.reservedSeats < 0 ||
      event.reservedSeats > event.capacity
    ) {
      throw new AppError(
        409,
        "INVALID_EVENT_CAPACITY",
        "Event capacity is not configured correctly"
      );
    }

    // Check seat availability
    const availableSeats =
      event.capacity - event.reservedSeats;

    if (availableSeats < quantity) {
      throw new AppError(
        409,
        "INSUFFICIENT_SEATS",
        "Requested number of seats is unavailable"
      );
    }

    // Validate event price
    if (
      !Number.isSafeInteger(event.priceInPaise) ||
      event.priceInPaise < 0
    ) {
      throw new AppError(
        409,
        "INVALID_EVENT_PRICE",
        "Event price is invalid"
      );
    }

    // Validate supported currency
    if (event.currency !== BookingCurrency.INR) {
      throw new AppError(
        409,
        "UNSUPPORTED_CURRENCY",
        "Only INR bookings are supported"
      );
    }

    // Calculate total booking amount
    const amountInPaise =
      event.priceInPaise * quantity;

    if (
      !Number.isSafeInteger(amountInPaise) ||
      (amountInPaise > 0 && amountInPaise < 100)
    ) {
      throw new AppError(
        409,
        "INVALID_BOOKING_AMOUNT",
        "Calculated booking amount is invalid"
      );
    }

    return {
      event,
      quantity,
      unitPriceInPaise: event.priceInPaise,
      amountInPaise,
    };
  }
}

export default new BookingEligibilityService();