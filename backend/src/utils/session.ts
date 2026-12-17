import type { Request, Response } from "express";

import { env } from "../config/env.js";
import {
  SESSION_COOKIE_NAME,
} from "../config/session.js";
export const regenerateSession = (
  req: Request
): Promise<void> => {
  return new Promise((resolve, reject) => {
    req.session.regenerate((error) => {
      if (error) {
        reject(error);
        return;
      }

      resolve();
    });
  });
};

export const saveSession = (
  req: Request
): Promise<void> => {
  return new Promise((resolve, reject) => {
    req.session.save((error) => {
      if (error) {
        reject(error);
        return;
      }

      resolve();
    });
  });
};

export const destroySession = (
  req: Request
): Promise<void> => {
  return new Promise((resolve, reject) => {
    req.session.destroy((error) => {
      if (error) {
        reject(error);
        return;
      }

      resolve();
    });
  });
};

export const clearSessionCookie = (
  res: Response
): void => {
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
};