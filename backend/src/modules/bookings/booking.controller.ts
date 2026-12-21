import type {
  Request,
  RequestHandler,
} from "express";

import { AppError } from "../../errors/AppError.js";

import BookingService from
  "./services/booking.service.js";

import { BookingStatus } from "./booking.types.js";

import type {
  CreateBookingRequest,
  BookingIdRequest,
  CancelBookingRequest,
  GetMyBookingsRequest,
} from "./booking.validation.js";

// Get authenticated customer ID
const getCustomerId = (req: Request): string => {
  if (!req.user?.id) {
    throw new AppError(
      401,
      "UNAUTHENTICATED",
      "Authentication required"
    );
  }

  return req.user.id;
};

// Create booking
export const createBookingController: RequestHandler =
  async (req, res): Promise<void> => {
    const userId = getCustomerId(req);

    const validatedData: CreateBookingRequest =
      res.locals.validated;

    const booking = await BookingService.createBooking(
      userId,
      validatedData.body
    );

    const paymentRequired =
      booking.status === BookingStatus.PENDING_PAYMENT;

    res.status(201).json({
      success: true,

      message: paymentRequired
        ? "Booking created. Complete payment to confirm."
        : "Booking confirmed successfully",

      data: {
        bookingId: booking._id,
        bookingReference: booking.bookingReference,
        eventId: booking.eventId,
        bookingType: booking.bookingType,
        quantity: booking.quantity,
        unitPriceInPaise: booking.unitPriceInPaise,
        amountInPaise: booking.amountInPaise,
        currency: booking.currency,
        status: booking.status,
        paymentRequired,
        expiresAt: booking.expiresAt,
        confirmedAt: booking.confirmedAt,
      },
    });
  };

// Get customer's bookings
export const getMyBookingsController: RequestHandler =
  async (req, res): Promise<void> => {
    const userId = getCustomerId(req);

    const validatedData: GetMyBookingsRequest =
      res.locals.validated;

    const {
      page,
      limit,
      status,
      bookingType,
    } = validatedData.query;

    const result = await BookingService.getMyBookings(
      userId,
      {
        ...(status && { status }),
        ...(bookingType && { bookingType }),
      },
      { page, limit }
    );

    res.status(200).json({
      success: true,
      message: "Bookings fetched successfully",
      data: result.bookings,
      pagination: result.pagination,
    });
  };

// Get booking details
export const getBookingByIdController: RequestHandler =
  async (req, res): Promise<void> => {
    const userId = getCustomerId(req);

    const validatedData: BookingIdRequest =
      res.locals.validated;

    const booking = await BookingService.getBookingById(
      validatedData.params.bookingId,
      userId
    );

    res.status(200).json({
      success: true,
      message: "Booking fetched successfully",
      data: booking,
    });
  };

// Cancel booking
export const cancelBookingController: RequestHandler =
  async (req, res): Promise<void> => {
    const userId = getCustomerId(req);

    const validatedData: CancelBookingRequest =
      res.locals.validated;

    const booking = await BookingService.cancelBooking(
      validatedData.params.bookingId,
      userId,
      validatedData.body.reason
    );

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",

      data: {
        bookingId: booking._id,
        bookingReference: booking.bookingReference,
        status: booking.status,
        cancelledAt: booking.cancelledAt,
        cancellationReason: booking.cancellationReason,
      },
    });
  };