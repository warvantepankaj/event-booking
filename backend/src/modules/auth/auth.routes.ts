import { Router } from "express";

import { validate } from "../../middleware/validate.js";
import { getCsrfToken } from "../../middleware/csrf.middleware.js";
import { registerSchema, loginSchema } from "./auth.validation.js";

import {
  registerController,
  loginController,
  logoutController,
  getCurrentUserController,
} from "./auth.controller.js";

import { authenticate } from "../../middleware/authenticate.js";

import { authorize } from "../../middleware/authorize.js";
import {
  loginRateLimiter,
  registerRateLimiter,
} from "../../middleware/rateLimit.middleware.js";

const router = Router();

router.post(
  "/register",
  registerRateLimiter,
  validate(registerSchema),
  registerController,
);

router.post("/login", loginRateLimiter, validate(loginSchema), loginController);

router.post("/logout", logoutController);

router.get("/me", authenticate, getCurrentUserController);

router.get("/test/protected", authenticate, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Protected route accessed",
    data: req.user,
  });
});

router.get(
  "/test/customer",
  authenticate,
  authorize("CUSTOMER"),
  (_req, res) => {
    res.status(200).json({
      success: true,
      message: "Customer access granted",
    });
  },
);

router.get(
  "/test/organizer",
  authenticate,
  authorize("ORGANIZER", "ADMIN"),
  (_req, res) => {
    res.status(200).json({
      success: true,
      message: "Organizer access granted",
    });
  },
);

router.get("/test/admin", authenticate, authorize("ADMIN"), (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Admin access granted",
  });
});
router.get("/csrf-token", getCsrfToken);

export default router;
