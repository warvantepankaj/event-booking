import { Router } from "express";

import { authenticate } from "../../middleware/authenticate.js";

import { authorize } from "../../middleware/authorize.js";

import { validate } from "../../middleware/validate.js";

import {
  createPaymentOrderController,
  verifyPaymentController,
} from "./controllers/payment.controller.js";

import {
  createPaymentOrderSchema,
  verifyPaymentSchema,
} from "./payment.validation.js";

const router = Router();

// Create or reuse payment order
router.post(
  "/orders",
  authenticate,
  authorize("CUSTOMER"),
  validate(createPaymentOrderSchema),
  createPaymentOrderController,
);

// Verify payment and confirm booking
router.post(
  "/verify",
  authenticate,
  authorize("CUSTOMER"),
  validate(verifyPaymentSchema),
  verifyPaymentController,
);

export default router;