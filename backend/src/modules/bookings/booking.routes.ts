import { Router } from "express";

import { authenticate } from
  "../../middleware/authenticate.js";

import { authorize } from
  "../../middleware/authorize.js";

import { validate } from
  "../../middleware/validate.js";

import {
  createBookingSchema,
  bookingIdSchema,
  cancelBookingSchema,
  getMyBookingsSchema,
} from "./booking.validation.js";

import {
  createBookingController,
  getMyBookingsController,
  getBookingByIdController,
  cancelBookingController,
} from "./booking.controller.js";

const router = Router();

// Create booking
router.post(
  "/",
  authenticate,
  authorize("CUSTOMER"),
  validate(createBookingSchema),
  createBookingController
);

// Get customer's own bookings
router.get(
  "/me",
  authenticate,
  authorize("CUSTOMER"),
  validate(getMyBookingsSchema),
  getMyBookingsController
);

// Get individual booking
router.get(
  "/:bookingId",
  authenticate,
  authorize("CUSTOMER"),
  validate(bookingIdSchema),
  getBookingByIdController
);

// Cancel booking
router.patch(
  "/:bookingId/cancel",
  authenticate,
  authorize("CUSTOMER"),
  validate(cancelBookingSchema),
  cancelBookingController
);

export default router;