import { Router } from "express";

import { validate } from "../../middleware/validate.js";

import {
  registerSchema,
  loginSchema,
} from "./auth.validation.js";

import {
  registerController,
  loginController,
} from "./auth.controller.js";

const router = Router();

router.post(
  "/register",
  validate(registerSchema),
  registerController
);

router.post(
  "/login",
  validate(loginSchema),
  loginController
);

export default router;