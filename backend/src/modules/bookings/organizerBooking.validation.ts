import { z } from "zod";
import { BookingStatus } from "./booking.types.js";

const eventParamsSchema = z.object({
  eventId: z
    .string()
    .regex(/^[a-fA-F0-9]{24}$/, "Invalid event ID"),
});

const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).max(100000).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(10),
});

// Get all event bookings
export const organizerBookingsSchema = z.object({
  params: eventParamsSchema,

  query: paginationSchema.extend({
    status: z.enum(BookingStatus).optional(),
  }),
});

// Get confirmed attendees
export const eventAttendeesSchema = z.object({
  params: eventParamsSchema,

  query: paginationSchema,
});

// Get booking statistics
export const bookingStatisticsSchema = z.object({
  params: eventParamsSchema,
});

// Request types
export type OrganizerBookingsRequest = z.infer<
  typeof organizerBookingsSchema
>;

export type EventAttendeesRequest = z.infer<
  typeof eventAttendeesSchema
>;

export type BookingStatisticsRequest = z.infer<
  typeof bookingStatisticsSchema
>;