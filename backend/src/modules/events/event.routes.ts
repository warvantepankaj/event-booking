
import { Router } from "express";

import EventController from "./event.controller.js";

// These middleware files/functions need to be provided
// by your authentication module.
import { authenticate } from "../../middleware/authenticate.js";
import { authorize } from "../../middleware/authorize.js";

const router = Router();
// ==========================================
// HOST APIs
// ==========================================

router.post(
  "/host/events",
  authenticate,
  authorize("ORGANIZER"),
  EventController.createEvent
);

router.get(
  "/host/events",
  authenticate,
  authorize("ORGANIZER"),
  EventController.getHostEvents
);

router.patch(
  "/host/events/:id",
  authenticate,
  authorize("ORGANIZER"),
  EventController.updateEvent
);

router.delete(
  "/host/events/:id",
  authenticate,
  authorize("ORGANIZER"),
  EventController.deleteEvent
);


// ==========================================
// AUTHENTICATED USER APIs
// ==========================================

router.get(
  "/events",
  authenticate,
  EventController.getAllPublishedEvents
);

export default router;
