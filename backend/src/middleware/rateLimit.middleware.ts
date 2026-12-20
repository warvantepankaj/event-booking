import { rateLimit } from "express-rate-limit";
import { AppError } from "../errors/AppError.js";

// Login rate limiter
export const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,

  standardHeaders: "draft-8",
  legacyHeaders: false,

  skipSuccessfulRequests: true,

  handler: (_req, _res, next) => {
    next(
      new AppError(
        429,
        "LOGIN_RATE_LIMIT_EXCEEDED",
        "Too many failed login attempts. Please try again later."
      )
    );
  },
});

// Registration rate limiter
export const registerRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,

  standardHeaders: "draft-8",
  legacyHeaders: false,

  handler: (_req, _res, next) => {
    next(
      new AppError(
        429,
        "REGISTER_RATE_LIMIT_EXCEEDED",
        "Too many registration attempts. Please try again later."
      )
    );
  },
});