
import { Router } from "express";

import EventController from "./event.controller.js";

// These middleware files/functions need to be provided
// by your authentication module.
import { authenticateUser } from "../../middleware/auth.middleware.js";
import { authorizeHost } from "../../middleware/authorize.middleware.js";

const router = Router();
// ==========================================
// HOST APIs
// ==========================================

router.post(
  "/host/events",
  authenticateUser,
  authorizeHost,
  EventController.createEvent
);

router.get(
  "/host/events",
  authenticateUser,
  authorizeHost,
  EventController.getHostEvents
);

router.patch(
  "/host/events/:id",
  authenticateUser,
  authorizeHost,
  EventController.updateEvent
);

router.delete(
  "/host/events/:id",
  authenticateUser,
  authorizeHost,
  EventController.deleteEvent
);


// ==========================================
// AUTHENTICATED USER APIs
// ==========================================

router.get(
  "/events",
  authenticateUser,
  EventController.getAllPublishedEvents
);

export default router;
