import type { RequestHandler } from "express";

import { AppError } from "../errors/AppError.js";

export const authorizeHost: RequestHandler = (
  req,
  _res,
  next
): void => {
  try {
    // Authentication must happen before authorization
    if (!req.user) {
      throw new AppError(
        401,
        "UNAUTHENTICATED",
        "Please log in to access this resource"
      );
    }

    // Only ORGANIZER can access host APIs
    if (req.user.role !== "ORGANIZER") {
      throw new AppError(
        403,
        "FORBIDDEN",
        "You are not authorized to access host resources"
      );
    }

    next();

  } catch (error) {
    next(error);
  }
};