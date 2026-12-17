import express from "express";
import mongoose from "mongoose";
import eventRoutes from "./modules/events/event.routes.js";

const app = express();

app.use(express.json());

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
  const isDatabaseConnected =
    mongoose.connection.readyState === 1;

  if (!isDatabaseConnected) {
    res.status(503).json({
      success: false,
      error: {
        code: "SERVICE_UNAVAILABLE",
        message: "Database is not ready",
      },
    });

    return;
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

export default app;