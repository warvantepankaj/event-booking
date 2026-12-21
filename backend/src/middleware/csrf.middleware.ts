import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { randomBytes, timingSafeEqual } from "node:crypto";

import { AppError } from "../errors/AppError.js";

const SAFE_METHODS = new Set([
  "GET",
  "HEAD",
  "OPTIONS",
]);

// Generate a CSRF token for the current session
export const getCsrfToken = (
  req: Request,
  res: Response
) => {
  if (!req.session.csrfToken) {
    req.session.csrfToken = randomBytes(32).toString("hex");
  }


  res.on("finish", () => {
    console.log(
      "Set-Cookie sent:",
      Boolean(res.getHeader("Set-Cookie"))
    );
  });

  res.setHeader("Cache-Control", "no-store");

  return res.status(200).json({
    success: true,
    message: "CSRF token generated successfully",
    data: {
      csrfToken: req.session.csrfToken,
    },
  });
};

// Validate CSRF token
export const csrfProtection = (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  if (SAFE_METHODS.has(req.method)) {
    return next();
  }

  const sessionToken = req.session.csrfToken;
  const requestToken = req.get("X-CSRF-Token");

  if (
    !sessionToken ||
    !requestToken ||
    !/^[a-f0-9]{64}$/.test(requestToken)
  ) {
    return next(
      new AppError(
        403,
        "INVALID_CSRF_TOKEN",
        "Invalid or missing CSRF token"
      )
    );
  }

  const expected = Buffer.from(sessionToken, "utf8");
  const received = Buffer.from(requestToken, "utf8");

  if (
    expected.length !== received.length ||
    !timingSafeEqual(expected, received)
  ) {
    return next(
      new AppError(
        403,
        "INVALID_CSRF_TOKEN",
        "Invalid or missing CSRF token"
      )
    );
  }

  return next();
};