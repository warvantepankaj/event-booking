import { Router } from "express";

import { authenticate } from "../../middleware/authenticate.js";
import { authorize } from "../../middleware/authorize.js";
import { validate } from "../../middleware/validate.js";

import {
  createEventController,
  getHostEventsController,
  updateEventController,
  deleteEventController,
  getAllPublishedEventsController,
} from "./event.controller.js";

import {
  createEventSchema,
  updateEventSchema,
  deleteEventSchema,
  getHostEventsSchema,
  getAllPublishedEventsSchema,
} from "./event.validation.js";

const router = Router();

// ==========================================
// ORGANIZER APIs
// ==========================================

// Create event
router.post(
  "/",
  authenticate,
  authorize("ORGANIZER"),
  validate(createEventSchema),
  createEventController
);

// Get organizer's own events
router.get(
  "/my-events",
  authenticate,
  authorize("ORGANIZER"),
  validate(getHostEventsSchema),
  getHostEventsController
);

// Update event
router.patch(
  "/:id",
  authenticate,
  authorize("ORGANIZER"),
  validate(updateEventSchema),
  updateEventController
);

// Delete event
router.delete(
  "/:id",
  authenticate,
  authorize("ORGANIZER"),
  validate(deleteEventSchema),
  deleteEventController
);

// ==========================================
// AUTHENTICATED USER APIs
// ==========================================

// Get all published events
router.get(
  "/",
  authenticate,
  validate(getAllPublishedEventsSchema),
  getAllPublishedEventsController
);

export default router;