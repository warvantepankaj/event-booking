
import { z } from "zod";

import {
  EventCategory,
  EventMode,
  EventStatus,
} from "./event.types.js";

// ==========================================
// Common schemas
// ==========================================

const eventIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid event ID");

const priceSchema = z
  .number()
  .int("Price must be an integer")
  .min(0, "Price cannot be negative")
  .max(Number.MAX_SAFE_INTEGER, "Price exceeds the safe integer limit");

const dateSchema = z.coerce.date();

const meetingUrlSchema = z
  .string()
  .trim()
  .url("Invalid meeting URL")
  .refine(
    (value) => ["http:", "https:"].includes(new URL(value).protocol),
    "Meeting URL must use HTTP or HTTPS"
  );

// ==========================================
// Create Event Schema
// ==========================================

export const createEventSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "Title must contain at least 3 characters")
      .max(150, "Title cannot exceed 150 characters"),

    description: z
      .string()
      .trim()
      .min(10, "Description must contain at least 10 characters")
      .max(5000, "Description cannot exceed 5000 characters"),

    category: z.nativeEnum(EventCategory),

    coverImageUrl: z
      .string()
      .trim()
      .url("Invalid cover image URL")
      .optional(),

    startAt: dateSchema,

    endAt: dateSchema,

    mode: z.nativeEnum(EventMode),

    venue: z
      .string()
      .trim()
      .min(1, "Venue cannot be empty")
      .max(300, "Venue cannot exceed 300 characters")
      .optional(),

    meetingUrl: meetingUrlSchema.optional(),

    priceInPaise: priceSchema,

    status: z.nativeEnum(EventStatus).optional(),
  })
  .superRefine((data, ctx) => {
    // Validate event dates
    if (data.endAt <= data.startAt) {
      ctx.addIssue({
        code: "custom",
        path: ["endAt"],
        message: "End time must be after start time",
      });
    }

    // Validate mode-specific fields
    if (data.mode === EventMode.OFFLINE && !data.venue) {
      ctx.addIssue({
        code: "custom",
        path: ["venue"],
        message: "Venue is required for offline events",
      });
    }

    if (data.mode === EventMode.ONLINE && !data.meetingUrl) {
      ctx.addIssue({
        code: "custom",
        path: ["meetingUrl"],
        message: "Meeting URL is required for online events",
      });
    }
  });

// ==========================================
// Update Event Schema
// ==========================================

export const updateEventSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3)
      .max(150)
      .optional(),

    description: z
      .string()
      .trim()
      .min(10)
      .max(5000)
      .optional(),

    category: z.nativeEnum(EventCategory).optional(),

    coverImageUrl: z
      .string()
      .trim()
      .url("Invalid cover image URL")
      .optional(),

    startAt: dateSchema.optional(),

    endAt: dateSchema.optional(),

    mode: z.nativeEnum(EventMode).optional(),

    venue: z
      .string()
      .trim()
      .min(1)
      .max(300)
      .optional(),

    meetingUrl: meetingUrlSchema.optional(),

    priceInPaise: priceSchema.optional(),

    status: z.nativeEnum(EventStatus).optional(),
  })
  .strict()
  .refine(
    (data) => Object.keys(data).length > 0,
    {
      message: "At least one field must be provided for update",
    }
  )
  .superRefine((data, ctx) => {
    if (
      data.startAt &&
      data.endAt &&
      data.endAt <= data.startAt
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["endAt"],
        message: "End time must be after start time",
      });
    }

    // Validate mode-specific fields when supplied together
    if (data.mode === EventMode.OFFLINE && data.meetingUrl) {
      ctx.addIssue({
        code: "custom",
        path: ["meetingUrl"],
        message: "Meeting URL is not applicable to offline events",
      });
    }

    if (data.mode === EventMode.ONLINE && data.venue) {
      ctx.addIssue({
        code: "custom",
        path: ["venue"],
        message: "Venue is not applicable to online events",
      });
    }
  });

// ==========================================
// Event ID Schema
// ==========================================

export const eventIdParamSchema = z.object({
  id: eventIdSchema,
});

// ==========================================
// Pagination Schema
// ==========================================

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(10).default(10),
});

// ==========================================
// Event Filters Schema
// ==========================================

export const eventFiltersSchema = z.object({
  category: z.nativeEnum(EventCategory).optional(),

  mode: z.nativeEnum(EventMode).optional(),

  startDate: dateSchema.optional(),

  endDate: dateSchema.optional(),

  minPrice: z.coerce.number().int().min(0).max(Number.MAX_SAFE_INTEGER).optional(),

  maxPrice: z.coerce.number().int().min(0).max(Number.MAX_SAFE_INTEGER).optional(),

  search: z.string().trim().optional(),
}).superRefine((data, ctx) => {
  if (
    data.minPrice !== undefined &&
    data.maxPrice !== undefined &&
    data.minPrice > data.maxPrice
  ) {
    ctx.addIssue({
      code: "custom",
      path: ["maxPrice"],
      message: "Maximum price must be greater than or equal to minimum price",
    });
  }

  if (
    data.startDate &&
    data.endDate &&
    data.startDate > data.endDate
  ) {
    ctx.addIssue({
      code: "custom",
      path: ["endDate"],
      message: "End date cannot be before start date",
    });
  }
});

// ==========================================
// Inferred Types
// ==========================================

export type CreateEventInput = z.infer<typeof createEventSchema>;

export type UpdateEventInput = z.infer<typeof updateEventSchema>;

export type EventIdParams = z.infer<typeof eventIdParamSchema>;

export type PaginationInput = z.infer<typeof paginationSchema>;

export type EventFiltersInput = z.infer<typeof eventFiltersSchema>;
