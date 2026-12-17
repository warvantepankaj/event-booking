
import mongoose from "mongoose";

import { EventMode, EventCategory } from "./event.types.js";
import type {
  EventFilters,
  PaginationOptions,
} from "./event.types.js";

// Validate event dates
export const validateEventDates = (
  startAt: Date | string,
  endAt: Date | string
): void => {
  const start = new Date(startAt);
  const end = new Date(endAt);

  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    throw new Error("Invalid event dates");
  }

  if (end <= start) {
    throw new Error("End time must be after start time");
  }
};

// Validate online/offline event details
export const validateEventMode = (
  mode: EventMode,
  venue?: string,
  meetingUrl?: string
): void => {
  if (!Object.values(EventMode).includes(mode)) {
    throw new Error("Invalid event mode");
  }

  if (mode === EventMode.OFFLINE && !venue?.trim()) {
    throw new Error("Venue is required for offline events");
  }

  if (mode === EventMode.ONLINE) {
    if (!meetingUrl?.trim()) {
      throw new Error("Meeting URL is required for online events");
    }

    try {
      const url = new URL(meetingUrl);

      if (!["http:", "https:"].includes(url.protocol)) {
        throw new Error();
      }
    } catch {
      throw new Error("Invalid meeting URL");
    }
  }
};

// Validate event price
export const validateEventPrice = (priceInPaise: number): void => {
  if (
    !Number.isSafeInteger(priceInPaise) ||
    priceInPaise < 0
  ) {
    throw new Error("Price must be a non-negative safe integer");
  }
};

// Validate MongoDB ObjectId
export const validateEventId = (eventId: string): void => {
  if (!mongoose.Types.ObjectId.isValid(eventId)) {
    throw new Error("Invalid event ID");
  }
};

// Validate pagination
export const validatePagination = (
  pagination: PaginationOptions
): void => {
  const { page, limit } = pagination;

  if (!Number.isInteger(page) || page < 1) {
    throw new Error("Page must be a positive integer");
  }

  if (!Number.isInteger(limit) || limit < 1 || limit > 10) {
    throw new Error("Limit must be between 1 and 10");
  }
};

// Validate event filters
export const validateEventFilters = (
  filters: EventFilters
): void => {
  if (
    filters.category &&
    !Object.values(EventCategory).includes(filters.category)
  ) {
    throw new Error("Invalid event category");
  }

  if (
    filters.mode &&
    !Object.values(EventMode).includes(filters.mode)
  ) {
    throw new Error("Invalid event mode");
  }

  if (
    filters.minPrice !== undefined &&
    (!Number.isSafeInteger(filters.minPrice) || filters.minPrice < 0)
  ) {
    throw new Error("Invalid minimum price");
  }

  if (
    filters.maxPrice !== undefined &&
    (!Number.isSafeInteger(filters.maxPrice) || filters.maxPrice < 0)
  ) {
    throw new Error("Invalid maximum price");
  }

  if (
    filters.minPrice !== undefined &&
    filters.maxPrice !== undefined &&
    filters.minPrice > filters.maxPrice
  ) {
    throw new Error("Minimum price cannot exceed maximum price");
  }

  if (filters.startDate || filters.endDate) {
    const start = filters.startDate;
    const end = filters.endDate;

    if (start && isNaN(start.getTime())) {
      throw new Error("Invalid start date filter");
    }

    if (end && isNaN(end.getTime())) {
      throw new Error("Invalid end date filter");
    }

    if (start && end && start > end) {
      throw new Error("Start date cannot be after end date");
    }
  }
};
