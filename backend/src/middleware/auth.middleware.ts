import type { RequestHandler } from "express";
import mongoose from "mongoose";

import { User } from "../modules/users/user.model.js";
import { AppError } from "../errors/AppError.js";

export const authenticateUser: RequestHandler = async (
  req,
  _res,
  next
): Promise<void> => {
  try {
    // Check whether a session exists
    if (!req.session?.userId) {
      throw new AppError(
        401,
        "UNAUTHENTICATED",
        "Please log in to access this resource"
      );
    }

    // Validate user ID stored in session
    if (!mongoose.Types.ObjectId.isValid(req.session.userId)) {
      throw new AppError(
        401,
        "INVALID_SESSION",
        "Your session is invalid. Please log in again"
      );
    }

    // Fetch current user from database
    const user = await User.findById(req.session.userId);

    if (!user) {
      throw new AppError(
        401,
        "USER_NOT_FOUND",
        "User account not found. Please log in again"
      );
    }

    // Attach authenticated user to request
    req.user = {
      id: user._id.toString(),
      role: user.role,
    };

    next();

  } catch (error) {
    next(error);
  }
};