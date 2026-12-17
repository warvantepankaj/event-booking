import type { ErrorRequestHandler } from "express";
import mongoose from "mongoose";
import { ZodError } from "zod";
import { AppError } from "../errors/AppError.js";

export const errorHandler: ErrorRequestHandler = (
  error: unknown,
  _req,
  res,
  next
): void => {
  if (res.headersSent) {
    next(error);
    return;
  }

  let appError: AppError;

  if (error instanceof AppError) {
    appError = error;
  } else if (error instanceof ZodError) {
    appError = new AppError(
      400,
      "VALIDATION_ERROR",
      "Request validation failed",
      error.issues.map((issue) => ({
        field: issue.path.map(String).join("."),
        message: issue.message,
      }))
    );
  } else if (error instanceof mongoose.Error.CastError) {
    appError = new AppError(
      400,
      "INVALID_FIELD_VALUE",
      "An invalid field value was provided"
    );
  } else if (
    error instanceof mongoose.Error.ValidationError
  ) {
    appError = new AppError(
      400,
      "DATABASE_VALIDATION_ERROR",
      "Data validation failed"
    );
  } else if (
    error instanceof mongoose.mongo.MongoServerError &&
    error.code === 11000
  ) {
    appError = new AppError(
      409,
      "DUPLICATE_RESOURCE",
      "A resource with these unique values already exists"
    );
  } else if (
    error instanceof SyntaxError &&
    "type" in error &&
    error.type === "entity.parse.failed"
  ) {
    appError = new AppError(
      400,
      "INVALID_JSON",
      "The request body contains invalid JSON"
    );
  } else if (
    error instanceof Error &&
    "type" in error &&
    error.type === "entity.too.large"
  ) {
    appError = new AppError(
      413,
      "PAYLOAD_TOO_LARGE",
      "The request body exceeds the allowed size"
    );
  } else {
    appError = new AppError(
      500,
      "INTERNAL_SERVER_ERROR",
      "Something went wrong. Please try again later."
    );
  }

  if (appError.statusCode >= 500) {
    console.error("Request failed:", {
      code: appError.code,
      statusCode: appError.statusCode,
      errorName:
        error instanceof Error
          ? error.name
          : "UnknownError",
    });
  }

  res.status(appError.statusCode).json({
    success: false,
    error: {
      code: appError.code,
      message: appError.message,
      ...(appError.details && {
        details: appError.details,
      }),
    },
  });
};