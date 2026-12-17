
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

import {
  validateEventDates,
  validateEventMode,
  validateEventPrice,
  validateEventId,
  validatePagination,
  validateEventFilters,
} from "./event.validation.js";

class EventService {

  // Create event
  async createEvent(
    hostId: Types.ObjectId,
    data: CreateEventDTO
  ) {
    validateEventDates(data.startAt, data.endAt);

    validateEventMode(
      data.mode,
      data.venue,
      data.meetingUrl
    );

    validateEventPrice(data.priceInPaise);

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
    validatePagination(pagination);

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
    validateEventId(eventId);

    const existingEvent = await EventRepository.findByIdAndHost(
      eventId,
      hostId
    );

    if (!existingEvent) {
      throw new Error("Event not found");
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
    validateEventDates(finalStartAt, finalEndAt);

    validateEventMode(
      finalMode,
      finalVenue,
      finalMeetingUrl
    );

    if (data.priceInPaise !== undefined) {
      validateEventPrice(data.priceInPaise);
    }

    // Prepare update data
    const updateData: UpdateEventDTO = { ...data };
    const unsetFields: string[] = [];

    // Remove fields not applicable to selected mode
    if (finalMode === EventMode.ONLINE) {
      delete updateData.venue;
      unsetFields.push("venue");
    } else {
      delete updateData.meetingUrl;
      unsetFields.push("meetingUrl");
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
    validateEventId(eventId);

    const deletedEvent = await EventRepository.deleteByIdAndHost(
      eventId,
      hostId
    );

    if (!deletedEvent) {
      throw new Error("Event not found");
    }

    return deletedEvent;
  }

  // Get all published events with filters and pagination
  async getAllPublishedEvents(
    filters: EventFilters,
    pagination: PaginationOptions
  ) {
    validatePagination(pagination);
    validateEventFilters(filters);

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
