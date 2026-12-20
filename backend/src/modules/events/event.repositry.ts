
import { Types } from "mongoose";
import Event from "./event.modal.js";
import type {
  EventFilters,
  IEvent,
  PaginationOptions,
  UpdateEventDTO,
} from "./event.types.js";

import { EventMode } from "./event.types.js";


class EventRepository {
  // Create an event
  async create(data: Partial<IEvent>) {
    return await Event.create(data);
  }

  // Get all events created by a particular host
  async findByHost(
    hostId: Types.ObjectId,
    pagination: PaginationOptions
  ) {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    return await Event.find({ createdBy: hostId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
  }

  // Count host's events
  async countByHost(hostId: Types.ObjectId) {
    return await Event.countDocuments({
      createdBy: hostId,
    });
  }

  // Find an event belonging to a particular host
  async findByIdAndHost(
    eventId: string,
    hostId: Types.ObjectId
  ) {
    return await Event.findOne({
      _id: eventId,
      createdBy: hostId,
    });
  }

  // Update an event belonging to a particular host
  async updateByIdAndHost(
  eventId: string,
  hostId: Types.ObjectId,
  data: UpdateEventDTO,
  mode: EventMode,
  updatedAt: Date
) {
  const unsetFields =
    mode === EventMode.ONLINE
      ? { venue: 1 as const }
      : { meetingUrl: 1 as const };

  return Event.findOneAndUpdate(
    {
      _id: eventId,
      createdBy: hostId,
      updatedAt,

      ...(data.capacity !== undefined && {
        reservedSeats: {
          $lte: data.capacity,
        },
      }),
    },
    {
      $set: data,
      $unset: unsetFields,
    },
    {
      new: true,
      runValidators: true,
    }
  );
}

  // Delete an event belonging to a particular host
  async deleteByIdAndHost(
  eventId: string,
  hostId: Types.ObjectId
) {
  return Event.findOneAndDelete({
    _id: eventId,
    createdBy: hostId,
    reservedSeats: 0,
  });
}

  // Private method to build query for published events based on filters
  private buildPublicQuery(filters: EventFilters) {
    const query: Record<string, any> = {
      status: "PUBLISHED",
    };

    if (filters.category) query.category = filters.category;
    if (filters.mode) query.mode = filters.mode;

    if (filters.startDate || filters.endDate) {
      query.startAt = {};

      if (filters.startDate) {
        query.startAt.$gte = filters.startDate;
      }

      if (filters.endDate) {
        query.startAt.$lt = filters.endDate;
      }
    }

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      query.priceInPaise = {};

      if (filters.minPrice !== undefined) {
        query.priceInPaise.$gte = filters.minPrice;
      }

      if (filters.maxPrice !== undefined) {
        query.priceInPaise.$lte = filters.maxPrice;
      }
    }

    if (filters.search) {
      const escapedSearch = filters.search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      query.title = {
        $regex: escapedSearch,
        $options: "i",
      };
    }

    return query;
  }

  // Find published events based on filters and pagination
  async findPublishedEvents(
    filters: EventFilters,
    pagination: PaginationOptions
  ) {
    const query = this.buildPublicQuery(filters);
    const { page, limit } = pagination;

    return await Event.find(query)
      .select("-meetingUrl")
      .sort({ startAt: 1 })
      .skip((page - 1) * limit)
      .limit(limit);
  }
  // Count published events based on filters
  async countPublishedEvents(filters: EventFilters) {
    return await Event.countDocuments(
      this.buildPublicQuery(filters)
    );
  }
}

export default new EventRepository();
