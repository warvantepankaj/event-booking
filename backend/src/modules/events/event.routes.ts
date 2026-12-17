
import { Router } from "express";

import EventController from "./event.controller.js";

// These middleware files/functions need to be provided
// by your authentication module.
// import { authenticateUser } from "../middleware/auth.middleware.js";
// import { authorizeHost } from "../middleware/authorize.middleware.js";

const router = Router();

// ==========================================
// HOST APIs
// Authentication + Host authorization
// ==========================================

// Create event
router.post(
  "/host/events",
//   authenticateUser,
//   authorizeHost,
  EventController.createEvent
);

// Get logged-in host's events
router.get(
  "/host/events",
//   authenticateUser,
//   authorizeHost,
  EventController.getHostEvents
);

// Update own event
router.patch(
  "/host/events/:id",
//   authenticateUser,
//   authorizeHost,
  EventController.updateEvent
);

// Delete own event
router.delete(
  "/host/events/:id",
//   authenticateUser,
//   authorizeHost,
  EventController.deleteEvent
);


// ==========================================
// PUBLIC APIs
// ==========================================

// Get all published events with filters and pagination
router.get(
  "/events",
  EventController.getAllPublishedEvents
);

// Get individual published event
// Add this after implementing getEventById in the controller.
// router.get("/events/:id", EventController.getEventById);


export default router;
