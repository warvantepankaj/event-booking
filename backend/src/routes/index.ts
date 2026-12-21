import { Router } from "express";

import authRoutes from "../modules/auth/auth.routes.js";
import userRoutes from "../modules/users/user.routes.js";
import eventRoutes from "../modules/events/event.routes.js";
import bookingRoutes from "../modules/bookings/booking.routes.js";
import organizerBookingRoutes from "../modules/bookings/organizerBooking.routes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/events", eventRoutes);
router.use("/bookings", bookingRoutes);
router.use("/bookings/events", organizerBookingRoutes);


export default router;