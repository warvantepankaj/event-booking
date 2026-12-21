import { z } from "zod";

import {
  BookingStatus,
  BookingType,
} from "./booking.types.js";

// MongoDB ObjectId validation
const objectIdSchema = z
  .string()
  .regex(
    /^[a-fA-F0-9]{24}$/,
    "Invalid MongoDB ObjectId"
  );

// Create booking
export const createBookingSchema = z.object({
  body: z.strictObject({
    eventId: objectIdSchema,

    quantity: z
      .number()
      .int("Quantity must be an integer")
      .min(1, "Minimum booking quantity is 1")
      .max(10, "Maximum booking quantity is 10")
      .default(1),
  }),
});

// Get booking details
export const bookingIdSchema = z.object({
  params: z.object({
    bookingId: objectIdSchema,
  }),
});

// Cancel booking
export const cancelBookingSchema = z.object({
  params: z.object({
    bookingId: objectIdSchema,
  }),

  body: z
    .strictObject({
      reason: z
        .string()
        .trim()
        .min(1, "Cancellation reason cannot be empty")
        .max(500, "Cancellation reason is too long")
        .optional(),
    })
    .default({}),
});

// Customer booking history
export const getMyBookingsSchema = z.object({
  query: z.strictObject({
    page: z
      .coerce
      .number()
      .int()
      .min(1)
      .default(1),

    limit: z
      .coerce
      .number()
      .int()
      .min(1)
      .max(50)
      .default(10),

    status: z.enum(BookingStatus).optional(),

    bookingType: z.enum(BookingType).optional(),
  }),
});

// Organizer event bookings
export const getEventBookingsSchema = z.object({
  params: z.object({
    eventId: objectIdSchema,
  }),

  query: z.strictObject({
    page: z
      .coerce
      .number()
      .int()
      .min(1)
      .default(1),

    limit: z
      .coerce
      .number()
      .int()
      .min(1)
      .max(50)
      .default(10),

    status: z.enum(BookingStatus).optional(),
  }),
});

// Request types
export type CreateBookingRequest =
  z.infer<typeof createBookingSchema>;

export type BookingIdRequest =
  z.infer<typeof bookingIdSchema>;

export type CancelBookingRequest =
  z.infer<typeof cancelBookingSchema>;

export type GetMyBookingsRequest =
  z.infer<typeof getMyBookingsSchema>;

export type GetEventBookingsRequest =
  z.infer<typeof getEventBookingsSchema>;