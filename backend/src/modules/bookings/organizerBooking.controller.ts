import type { RequestHandler } from "express";

import organizerBookingService from "./organizerBooking.service.js";

import { AppError } from "../../errors/AppError.js";

import type {
  OrganizerBookingsRequest,
  EventAttendeesRequest,
  BookingStatisticsRequest,
} from "./organizerBooking.validation.js";

// Get all bookings
export const getEventBookingsController: RequestHandler =
  async (req, res): Promise<void> => {
    if (!req.user) {
      throw new AppError(
        401,
        "UNAUTHENTICATED",
        "Authentication required",
      );
    }

    const validatedData: OrganizerBookingsRequest =
      res.locals.validated;

    const result =
      await organizerBookingService.getEventBookings(
        validatedData.params.eventId,
        req.user.id,
        req.user.role,
        validatedData.query,
      );

    res.set("Cache-Control", "no-store");

    res.status(200).json({
      success: true,
      message: "Event bookings retrieved successfully",
      data: result,
    });
  };

// Get confirmed attendees
export const getEventAttendeesController: RequestHandler =
  async (req, res): Promise<void> => {
    if (!req.user) {
      throw new AppError(
        401,
        "UNAUTHENTICATED",
        "Authentication required",
      );
    }

    const validatedData: EventAttendeesRequest =
      res.locals.validated;

    const result =
      await organizerBookingService.getEventAttendees(
        validatedData.params.eventId,
        req.user.id,
        req.user.role,
        validatedData.query,
      );

    res.set("Cache-Control", "no-store");

    res.status(200).json({
      success: true,
      message: "Event attendees retrieved successfully",
      data: result,
    });
  };

// Get statistics
export const getBookingStatisticsController: RequestHandler =
  async (req, res): Promise<void> => {
    if (!req.user) {
      throw new AppError(
        401,
        "UNAUTHENTICATED",
        "Authentication required",
      );
    }

    const validatedData: BookingStatisticsRequest =
      res.locals.validated;

    const result =
      await organizerBookingService.getBookingStatistics(
        validatedData.params.eventId,
        req.user.id,
        req.user.role,
      );

    res.set("Cache-Control", "no-store");

    res.status(200).json({
      success: true,
      message: "Booking statistics retrieved successfully",
      data: result,
    });
  };