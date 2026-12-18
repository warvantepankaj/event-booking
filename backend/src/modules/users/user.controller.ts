import type {
  RequestHandler,
} from "express";

import {
  AppError,
} from "../../errors/AppError.js";

import {
  updateUserProfile,
} from "./user.service.js";

import type {
  UpdateProfileRequest,
} from "./user.validation.js";

export const getProfileController: RequestHandler =
  (req, res): void => {
    if (!req.user) {
      throw new AppError(
        401,
        "UNAUTHENTICATED",
        "Authentication required"
      );
    }

    res.set("Cache-Control", "no-store");

    res.status(200).json({
      success: true,
      message: "Profile retrieved successfully",
      data: req.user,
    });
  };

export const updateProfileController: RequestHandler =
  async (req, res): Promise<void> => {
    if (!req.user) {
      throw new AppError(
        401,
        "UNAUTHENTICATED",
        "Authentication required"
      );
    }

    const validatedData: UpdateProfileRequest =
      res.locals.validated;

    const updatedUser = await updateUserProfile(
      req.user.id,
      validatedData.body
    );

    res.set("Cache-Control", "no-store");

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: updatedUser,
    });
  };