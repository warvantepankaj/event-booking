import { Router } from "express";

import { authenticate } from "../../middleware/authenticate.js";

import { authorize } from "../../middleware/authorize.js";

import { validate } from "../../middleware/validate.js";

import {
  organizerBookingsSchema,
  eventAttendeesSchema,
  bookingStatisticsSchema,
} from "./organizerBooking.validation.js";

import {
  getEventBookingsController,
  getEventAttendeesController,
  getBookingStatisticsController,
} from "./organizerBooking.controller.js";

const router = Router();

router.use(authenticate);

router.use(authorize("ORGANIZER", "ADMIN"));

// Get event bookings
router.get(
  "/:eventId",
  validate(organizerBookingsSchema),
  getEventBookingsController,
);

// Get confirmed attendees
router.get(
  "/:eventId/attendees",
  validate(eventAttendeesSchema),
  getEventAttendeesController,
);

// Get booking statistics
router.get(
  "/:eventId/statistics",
  validate(bookingStatisticsSchema),
  getBookingStatisticsController,
);

export default router;