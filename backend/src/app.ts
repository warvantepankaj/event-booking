import { z } from "zod";
import { validate } from "./middleware/validate.js";
import express from "express";
import mongoose from "mongoose";
import { AppError } from "./errors/AppError.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();

app.disable("x-powered-by");

app.use(express.json({ limit: "100kb" }));

app.get("/api/v1/health/live", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Eventify backend is running",
    data: {
      status: "UP",
    },
  });
});

app.get("/api/v1/health/ready", (_req, res) => {
  const isDatabaseConnected =
    mongoose.connection.readyState === 1;

  if (!isDatabaseConnected) {
    throw new AppError(
      503,
      "SERVICE_UNAVAILABLE",
      "Database is not ready"
    );
  }

  res.status(200).json({
    success: true,
    message: "Eventify backend is ready",
    data: {
      status: "UP",
      database: "CONNECTED",
    },
  });
});

// Register future application routes here.
const testSchema = z.object({
  body: z.strictObject({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().email().toLowerCase(),
    age: z.number().int().min(18).max(120),
  }),

  params: z.strictObject({
    id: z.string().regex(
      /^[a-fA-F0-9]{24}$/,
      "Invalid ID"
    ),
  }),

  query: z.strictObject({
    page: z.string()
      .regex(/^[1-9]\d*$/)
      .transform(Number)
      .pipe(z.number().int().min(1).max(10000))
      .default(1),
  }),
});

app.post(
  "/api/v1/test/validate/:id",
  validate(testSchema),
  (_req, res) => {
    const data: z.infer<typeof testSchema> =
      res.locals.validated;

    res.status(200).json({
      success: true,
      message: "Validation successful",
      data,
    });
  }
);
// Handle unmatched routes.
app.use(notFound);

// Centralized error handling must be last.
app.use(errorHandler);

export default app;