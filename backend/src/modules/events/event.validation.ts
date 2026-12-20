import { z } from "zod";

import { EventCategory, EventMode, EventStatus } from "./event.types.js";

// Common event fields
const eventSchema = z
  .object({
    title: z.string().trim().min(3).max(150),

    description: z.string().trim().min(10).max(5000),

    category: z.nativeEnum(EventCategory),

    coverImageUrl: z.string().trim().url().optional(),

    startAt: z.string().pipe(z.coerce.date()),

    endAt: z.string().pipe(z.coerce.date()),

    mode: z.nativeEnum(EventMode),

    venue: z.string().trim().min(1).max(300).optional(),

    meetingUrl: z
      .string()
      .trim()
      .url()
      .regex(/^https?:\/\//i, "Invalid meeting URL")
      .optional(),

    priceInPaise: z.number().int().nonnegative().safe(),
    capacity: z
      .number()
      .int("Capacity must be an integer")
      .min(1, "Capacity must be at least 1")
      .safe(),

    status: z.nativeEnum(EventStatus).optional(),
  })
  .strict();

// Event ID
const eventIdSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid event ID"),
});

// Pagination
const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(10).default(10),
});

// Create event
export const createEventSchema = z.object({
  body: eventSchema
    .refine((data) => data.endAt > data.startAt, {
      message: "End time must be after start time",
      path: ["endAt"],
    })
    .refine((data) => data.mode !== EventMode.OFFLINE || !!data.venue, {
      message: "Venue is required for offline events",
      path: ["venue"],
    })
    .refine((data) => data.mode !== EventMode.ONLINE || !!data.meetingUrl, {
      message: "Meeting URL is required for online events",
      path: ["meetingUrl"],
    }),
});

// Update event
export const updateEventSchema = z.object({
  params: eventIdSchema,

  body: eventSchema.partial().refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  }),
});

// Delete event
export const deleteEventSchema = z.object({
  params: eventIdSchema,
});

// Get host events
export const getHostEventsSchema = z.object({
  query: paginationSchema,
});

// Get all published events
export const getAllPublishedEventsSchema = z.object({
  query: paginationSchema
    .extend({
      category: z.nativeEnum(EventCategory).optional(),

      mode: z.nativeEnum(EventMode).optional(),

      startDate: z.string().pipe(z.coerce.date()).optional(),

      endDate: z.string().pipe(z.coerce.date()).optional(),

      minPrice: z.coerce.number().int().nonnegative().safe().optional(),

      maxPrice: z.coerce.number().int().nonnegative().safe().optional(),

      search: z.string().trim().max(150).optional(),
    })
    .refine(
      (data) =>
        data.minPrice === undefined ||
        data.maxPrice === undefined ||
        data.minPrice <= data.maxPrice,
      {
        message: "Minimum price cannot exceed maximum price",
        path: ["maxPrice"],
      },
    )
    .refine(
      (data) =>
        !data.startDate || !data.endDate || data.startDate <= data.endDate,
      {
        message: "Invalid date range",
        path: ["endDate"],
      },
    ),
});

// Request types
export type CreateEventRequest = z.infer<typeof createEventSchema>;

export type UpdateEventRequest = z.infer<typeof updateEventSchema>;

export type DeleteEventRequest = z.infer<typeof deleteEventSchema>;

export type GetHostEventsRequest = z.infer<typeof getHostEventsSchema>;

export type GetAllPublishedEventsRequest = z.infer<
  typeof getAllPublishedEventsSchema
>;
