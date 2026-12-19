import express from "express";
import mongoose from "mongoose";
import { helmetMiddleware } from "./config/helmet.js";
import { corsMiddleware } from "./config/cors.js";
import eventRoutes from "./modules/events/event.routes.js";
import { AppError } from "./errors/AppError.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";
import apiRoutes from "./routes/index.js";
import { sessionMiddleware } from "./config/session.js";

const app = express();

// Security middleware
app.use(helmetMiddleware);
app.use(corsMiddleware);

app.disable("x-powered-by");

app.use(express.json({ limit: "100kb" }));

app.use("/api", eventRoutes);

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
  const isDatabaseConnected = mongoose.connection.readyState === 1;

  if (!isDatabaseConnected) {
    throw new AppError(503, "SERVICE_UNAVAILABLE", "Database is not ready");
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

//application routes
app.use("/api/v1", sessionMiddleware, apiRoutes);

// Handle unmatched routes.
app.use(notFound);

// Centralized error handling must be last.
app.use(errorHandler);

export default app;
