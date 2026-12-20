import type { Request, RequestHandler } from "express";
import mongoose from "mongoose";

import { AppError } from "../../errors/AppError.js";

import * as EventService from "./event.service.js";

import type {
  CreateEventRequest,
  UpdateEventRequest,
  DeleteEventRequest,
  GetHostEventsRequest,
  GetAllPublishedEventsRequest,
} from "./event.validation.js";

// Get authenticated host ID
const getHostId = (req: Request): mongoose.Types.ObjectId => {
  if (!req.user?.id) {
    throw new AppError(
      401,
      "UNAUTHENTICATED",
      "Authentication required"
    );
  }

  if (!mongoose.isObjectIdOrHexString(req.user.id)) {
    throw new AppError(
      401,
      "UNAUTHENTICATED",
      "Invalid authenticated user ID"
    );
  }

  return new mongoose.Types.ObjectId(req.user.id);
};

// Create event
export const createEventController: RequestHandler =
  async (req, res): Promise<void> => {
    const hostId = getHostId(req);

    const validatedData: CreateEventRequest =
      res.locals.validated;

    const event = await EventService.createEvent(
      hostId,
      validatedData.body
    );

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: event,
    });
  };

// Get host's own events
export const getHostEventsController: RequestHandler =
  async (req, res): Promise<void> => {
    const hostId = getHostId(req);

    const validatedData: GetHostEventsRequest =
      res.locals.validated;

    const result = await EventService.getHostEvents(
      hostId,
      validatedData.query
    );

    res.status(200).json({
      success: true,
      message: "Host events fetched successfully",
      data: result.events,
      pagination: result.pagination,
    });
  };

// Update event
export const updateEventController: RequestHandler =
  async (req, res): Promise<void> => {
    const hostId = getHostId(req);

    const validatedData: UpdateEventRequest =
      res.locals.validated;

    const event = await EventService.updateEvent(
      validatedData.params.id,
      hostId,
      validatedData.body
    );

    res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: event,
    });
  };

// Delete event
export const deleteEventController: RequestHandler =
  async (req, res): Promise<void> => {
    const hostId = getHostId(req);

    const validatedData: DeleteEventRequest =
      res.locals.validated;

    await EventService.deleteEvent(
      validatedData.params.id,
      hostId
    );

    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
    });
  };

// Get all published events
export const getAllPublishedEventsController: RequestHandler =
  async (_req, res): Promise<void> => {
    const validatedData: GetAllPublishedEventsRequest =
      res.locals.validated;

    const { page, limit, ...filters } = validatedData.query;

    const result = await EventService.getAllPublishedEvents(
      filters,
      { page, limit }
    );

    res.status(200).json({
      success: true,
      message: "Events fetched successfully",
      data: result.events,
      pagination: result.pagination,
    });
  };