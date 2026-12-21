import type { Types } from "mongoose";

import { AppError } from "../../errors/AppError.js";

import EventRepository from "./event.repositry.js";

import {
  EventMode,
  EventStatus,
} from "./event.types.js";

import type {
  CreateEventDTO,
  UpdateEventDTO,
  EventFilters,
  PaginationOptions,
} from "./event.types.js";

// Validate event dates and mode
const validateEventDetails = (
  startAt: Date,
  endAt: Date,
  mode: EventMode,
  venue?: string,
  meetingUrl?: string
): void => {
  if (
    Number.isNaN(startAt.getTime()) ||
    Number.isNaN(endAt.getTime()) ||
    endAt <= startAt
  ) {
    throw new AppError(
      400,
      "INVALID_EVENT_DATES",
      "End time must be after start time"
    );
  }

  if (mode === EventMode.OFFLINE && !venue?.trim()) {
    throw new AppError(
      400,
      "VENUE_REQUIRED",
      "Venue is required for offline events"
    );
  }

  if (mode === EventMode.ONLINE && !meetingUrl?.trim()) {
    throw new AppError(
      400,
      "MEETING_URL_REQUIRED",
      "Meeting URL is required for online events"
    );
  }
};

// Prepare pagination response
const getPagination = (
  pagination: PaginationOptions,
  total: number
) => {
  const { page, limit } = pagination;

  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
};

// Create event
export const createEvent = async (
  hostId: Types.ObjectId,
  data: CreateEventDTO
) => {
  validateEventDetails(
    data.startAt,
    data.endAt,
    data.mode,
    data.venue,
    data.meetingUrl
  );

  const eventData = { ...data };

  if (data.mode === EventMode.ONLINE) {
    delete eventData.venue;
  } else {
    delete eventData.meetingUrl;
  }

  return EventRepository.create({
  ...eventData,
  createdBy: hostId,
  reservedSeats: 0,
  status: data.status ?? EventStatus.DRAFT,
});
};

// Get host's own events
export const getHostEvents = async (
  hostId: Types.ObjectId,
  pagination: PaginationOptions
) => {
  const [events, total] = await Promise.all([
    EventRepository.findByHost(hostId, pagination),
    EventRepository.countByHost(hostId),
  ]);

  return {
    events,
    pagination: getPagination(pagination, total),
  };
};

// Update event
export const updateEvent = async (
  eventId: string,
  hostId: Types.ObjectId,
  data: UpdateEventDTO
) => {
  const existingEvent =
    await EventRepository.findByIdAndHost(
      eventId,
      hostId
    );

  if (!existingEvent) {
    throw new AppError(
      404,
      "EVENT_NOT_FOUND",
      "Event not found"
    );
  }

  // Prevent reducing capacity below reserved seats
if (
  data.capacity !== undefined &&
  data.capacity < existingEvent.reservedSeats
) {
  throw new AppError(
    409,
    "INVALID_EVENT_CAPACITY",
    "Capacity cannot be lower than the number of reserved seats"
  );
}// Prevent reducing capacity below reserved seats
if (
  data.capacity !== undefined &&
  data.capacity < existingEvent.reservedSeats
) {
  throw new AppError(
    409,
    "INVALID_EVENT_CAPACITY",
    "Capacity cannot be lower than the number of reserved seats"
  );
}

  const startAt = data.startAt ?? existingEvent.startAt;

  const endAt = data.endAt ?? existingEvent.endAt;

  const mode = data.mode ?? existingEvent.mode;

  const modeChanged = mode !== existingEvent.mode;

  const venue = data.venue ??
    (modeChanged ? undefined : existingEvent.venue);

  const meetingUrl = data.meetingUrl ??
    (modeChanged ? undefined : existingEvent.meetingUrl);

  validateEventDetails(
    startAt,
    endAt,
    mode,
    venue,
    meetingUrl
  );

  const updateData = { ...data };

  if (mode === EventMode.ONLINE) {
    delete updateData.venue;
  } else {
    delete updateData.meetingUrl;
  }

  const updatedEvent =
    await EventRepository.updateByIdAndHost(
      eventId,
      hostId,
      updateData,
      mode,
      existingEvent.updatedAt
    );

  if (!updatedEvent) {
    throw new AppError(
      409,
      "EVENT_UPDATE_CONFLICT",
      "Event was modified or deleted. Please refresh and try again"
    );
  }

  return updatedEvent;
};

// Delete event
export const deleteEvent = async (
  eventId: string,
  hostId: Types.ObjectId
) => {
  const existingEvent =
    await EventRepository.findByIdAndHost(
      eventId,
      hostId
    );

  if (!existingEvent) {
    throw new AppError(
      404,
      "EVENT_NOT_FOUND",
      "Event not found"
    );
  }

  if (existingEvent.reservedSeats > 0) {
    throw new AppError(
      409,
      "EVENT_HAS_ACTIVE_BOOKINGS",
      "Cannot delete an event with active bookings"
    );
  }

  const deletedEvent =
    await EventRepository.deleteByIdAndHost(
      eventId,
      hostId
    );

  if (!deletedEvent) {
    throw new AppError(
      409,
      "EVENT_DELETE_CONFLICT",
      "Event was modified or has active bookings"
    );
  }

  return deletedEvent;
};

// Get all published events
export const getAllPublishedEvents = async (
  filters: EventFilters,
  pagination: PaginationOptions
) => {
  const [events, total] = await Promise.all([
    EventRepository.findPublishedEvents(
      filters,
      pagination
    ),
    EventRepository.countPublishedEvents(filters),
  ]);

  return {
    events,
    pagination: getPagination(pagination, total),
  };
};