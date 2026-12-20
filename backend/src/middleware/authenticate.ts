import type { RequestHandler } from "express";
import mongoose from "mongoose";

import { env } from "../config/env.js";
import { AppError } from "../errors/AppError.js";

import { User } from "../modules/users/user.model.js";
import {
  toPublicUser,
} from "../modules/users/user.mapper.js";

import {
  destroySession,
  clearSessionCookie,
} from "../utils/session.js";

export const authenticate: RequestHandler =
  async (req, res, next): Promise<void> => {
    
    const userId = req.session?.userId;

    const authenticatedAt =
      req.session?.authenticatedAt;

    if (!userId) {
      throw new AppError(
        401,
        "UNAUTHENTICATED",
        "Authentication required"
      );
    }

    const now = Date.now();

    const isExpired =
      typeof authenticatedAt !== "number" ||
      !Number.isFinite(authenticatedAt) ||
      authenticatedAt > now ||
      now - authenticatedAt >=
        env.SESSION_ABSOLUTE_TTL_MS;

    if (isExpired) {
      await destroySession(req);
      clearSessionCookie(res);

      throw new AppError(
        401,
        "SESSION_EXPIRED",
        "Your session has expired. Please log in again."
      );
    }

    if (!mongoose.isObjectIdOrHexString(userId)) {
      await destroySession(req);
      clearSessionCookie(res);

      throw new AppError(
        401,
        "INVALID_SESSION",
        "Invalid authentication session"
      );
    }

    const user = await User.findById(userId);

    if (!user) {
      await destroySession(req);
      clearSessionCookie(res);

      throw new AppError(
        401,
        "INVALID_SESSION",
        "Invalid authentication session"
      );
    }

    req.user = toPublicUser(user);

    next();
  };