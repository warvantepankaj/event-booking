import { Router } from "express";

import {
  authenticate,
} from "../../middleware/authenticate.js";

import {
  validate,
} from "../../middleware/validate.js";

import {
  updateProfileSchema,
} from "./user.validation.js";

import {
  getProfileController,
  updateProfileController,
} from "./user.controller.js";



const router = Router();

router.get(
  "/me",
  authenticate,
  getProfileController
);

router.patch(
  "/me",
  authenticate,
  validate(updateProfileSchema),
  updateProfileController
);

export default router;