
import { Types } from "mongoose";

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

import { AppError } from "../../errors/AppError.js";

class EventService {

  // Create event
  async createEvent(
    hostId: Types.ObjectId,
    data: CreateEventDTO
  ) {
    return await EventRepository.create({
      ...data,
      startAt: new Date(data.startAt),
      endAt: new Date(data.endAt),
      createdBy: hostId,
      status: data.status ?? EventStatus.DRAFT,
    });
  }

  // Get all events created by host
  async getHostEvents(
    hostId: Types.ObjectId,
    pagination: PaginationOptions
  ) {
    const { page, limit } = pagination;

    const [events, total] = await Promise.all([
      EventRepository.findByHost(hostId, pagination),
      EventRepository.countByHost(hostId),
    ]);

    return {
      events,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Update event
  async updateEvent(
    eventId: string,
    hostId: Types.ObjectId,
    data: UpdateEventDTO
  ) {
    const existingEvent = await EventRepository.findByIdAndHost(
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

    // Calculate final event values
    const finalStartAt = data.startAt !== undefined
      ? new Date(data.startAt)
      : existingEvent.startAt;

    const finalEndAt = data.endAt !== undefined
      ? new Date(data.endAt)
      : existingEvent.endAt;

    const finalMode = data.mode ?? existingEvent.mode;

    const finalVenue = data.venue ?? existingEvent.venue;

    const finalMeetingUrl =
      data.meetingUrl ?? existingEvent.meetingUrl;

    // Validate final event state
    if (
      isNaN(finalStartAt.getTime()) ||
      isNaN(finalEndAt.getTime()) ||
      finalEndAt <= finalStartAt
    ) {
      throw new AppError(
        400,
        "INVALID_EVENT_DATES",
        "End time must be after start time"
      );
    }

    if (
      finalMode === EventMode.OFFLINE &&
      !finalVenue?.trim()
    ) {
      throw new AppError(
        400,
        "VENUE_REQUIRED",
        "Venue is required for offline events"
      );
    }

    if (
      finalMode === EventMode.ONLINE &&
      !finalMeetingUrl?.trim()
    ) {
      throw new AppError(
        400,
        "MEETING_URL_REQUIRED",
        "Meeting URL is required for online events"
      );
    }

    // Prepare update data
    const updateData: UpdateEventDTO = { ...data };

    // Remove fields not applicable to selected mode
    if (finalMode === EventMode.ONLINE) {
      delete updateData.venue;
    } else {
      delete updateData.meetingUrl;
    }

    // Convert date strings to Date objects
    if (updateData.startAt !== undefined) {
      updateData.startAt = finalStartAt;
    }

    if (updateData.endAt !== undefined) {
      updateData.endAt = finalEndAt;
    }

    return await EventRepository.updateByIdAndHost(
      eventId,
      hostId,
      updateData
    );
  }

  // Delete event
  async deleteEvent(
    eventId: string,
    hostId: Types.ObjectId
  ) {
    const deletedEvent = await EventRepository.deleteByIdAndHost(
      eventId,
      hostId
    );

    if (!deletedEvent) {
      throw new AppError(
        404,
        "EVENT_NOT_FOUND",
        "Event not found"
      );
    }

    return deletedEvent;
  }

  // Get all published events with filters and pagination
  async getAllPublishedEvents(
    filters: EventFilters,
    pagination: PaginationOptions
  ) {
    const { page, limit } = pagination;

    const [events, total] = await Promise.all([
      EventRepository.findPublishedEvents(filters, pagination),
      EventRepository.countPublishedEvents(filters),
    ]);

    return {
      events,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}

export default new EventService();
