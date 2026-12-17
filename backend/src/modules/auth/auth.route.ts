import { Router } from "express";

import { validate } from "../../middleware/validate.js";
import { registerSchema } from "./auth.validation.js";
import { registerController } from "./auth.controller.js";

const router = Router();

router.post(
  "/register",
  validate(registerSchema),
  registerController
);

export default router;