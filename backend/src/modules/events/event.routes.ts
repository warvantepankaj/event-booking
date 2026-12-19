import { Router } from "express";

import EventController from "./event.controller.js";

import { authenticate } from "../../middleware/authenticate.js";
import { authorize } from "../../middleware/authorize.js";

const router = Router();

// ==========================================
// ORGANIZER APIs
// ==========================================

// Create event
router.post(
  "/",
  authenticate,
  authorize("ORGANIZER"),
  EventController.createEvent
);

// Get organizer's own events
router.get(
  "/my-events",
  authenticate,
  authorize("ORGANIZER"),
  EventController.getHostEvents
);

// Update event
router.patch(
  "/:id",
  authenticate,
  authorize("ORGANIZER"),
  EventController.updateEvent
);

// Delete event
router.delete(
  "/:id",
  authenticate,
  authorize("ORGANIZER"),
  EventController.deleteEvent
);

// ==========================================
// AUTHENTICATED USER APIs
// ==========================================

// Get all published events
router.get(
  "/",
  authenticate,
  EventController.getAllPublishedEvents
);

export default router;