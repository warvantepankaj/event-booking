import type { RequestHandler } from "express";

import { AppError } from "../errors/AppError.js";

import type {
  UserRole,
} from "../modules/users/user.types.js";

export const authorize = (
  ...allowedRoles: UserRole[]
): RequestHandler => {
  return (req, _res, next): void => {
    if (!req.user) {
      throw new AppError(
        401,
        "UNAUTHENTICATED",
        "Authentication required"
      );
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw new AppError(
        403,
        "FORBIDDEN",
        "You do not have permission to access this resource"
      );
    }

    next();
  };
};