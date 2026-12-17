
import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";

import EventService from "./event.service.js";

import type {
  CreateEventDTO,
  UpdateEventDTO,
  EventFilters,
  PaginationOptions,
} from "./event.types.js";

import {
  EventCategory,
  EventMode,
} from "./event.types.js";

// Get authenticated host ID
// const getHostId = (req: Request): mongoose.Types.ObjectId => {
//   if (!req.user?.id) {
//     throw new Error("User authentication required");
//   }

//     return new mongoose.Types.ObjectId(req.user.id);
// };
const getHostId = (): mongoose.Types.ObjectId => {
  return new mongoose.Types.ObjectId(
    "675a12345678901234567890"
  );
};

class EventController {

  // Create event
  async createEvent(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
     //const hostId = getHostId(req);
     const hostId = getHostId();

      const eventData = req.body as CreateEventDTO;

      const event = await EventService.createEvent(
        hostId,
        eventData
      );

      return res.status(201).json({
        success: true,
        message: "Event created successfully",
        data: event,
      });

    } catch (error) {
      next(error);
    }
  }

  // Get host's own events
  async getHostEvents(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
    //   const hostId = getHostId(req);
    const hostId = getHostId();

      const pagination: PaginationOptions = {
        page: Number(req.query.page) || 1,
        limit: Number(req.query.limit) || 10,
      };

      const result = await EventService.getHostEvents(
        hostId,
        pagination
      );

      return res.status(200).json({
        success: true,
        message: "Host events fetched successfully",
        data: result.events,
        pagination: result.pagination,
      });

    } catch (error) {
      next(error);
    }
  }

  // Update host's own event
  async updateEvent(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
    //   const hostId = getHostId(req);
    const hostId = getHostId();

      const eventData = req.body as UpdateEventDTO;

      const event = await EventService.updateEvent(
        String(req.params.id),
        hostId,
        eventData
      );

      return res.status(200).json({
        success: true,
        message: "Event updated successfully",
        data: event,
      });

    } catch (error) {
      next(error);
    }
  }

  // Delete host's own event
  async deleteEvent(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
    //   const hostId = getHostId(req);
    const hostId = getHostId();

      await EventService.deleteEvent(
        String(req.params.id),
        hostId
      );

      return res.status(200).json({
        success: true,
        message: "Event deleted successfully",
      });

    } catch (error) {
      next(error);
    }
  }

  // Get all published events with filters
  async getAllPublishedEvents(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const filters: EventFilters = {};

      if (req.query.category) {
        filters.category = req.query.category as EventCategory;
      }

      if (req.query.mode) {
        filters.mode = req.query.mode as EventMode;
      }

      if (req.query.startDate) {
        filters.startDate = new Date(req.query.startDate as string);
      }

      if (req.query.endDate) {
        filters.endDate = new Date(req.query.endDate as string);
      }

      if (req.query.minPrice !== undefined) {
        filters.minPrice = Number(req.query.minPrice);
      }

      if (req.query.maxPrice !== undefined) {
        filters.maxPrice = Number(req.query.maxPrice);
      }

      if (req.query.search) {
        filters.search = req.query.search as string;
      }

      const pagination: PaginationOptions = {
        page: Number(req.query.page) || 1,
        limit: Number(req.query.limit) || 10,
      };

      const result = await EventService.getAllPublishedEvents(
        filters,
        pagination
      );

      return res.status(200).json({
        success: true,
        message: "Events fetched successfully",
        data: result.events,
        pagination: result.pagination,
      });

    } catch (error) {
      next(error);
    }
  }
}

export default new EventController();
