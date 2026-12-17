import express from "express";

const app = express();

app.use(express.json());

app.get("/api/v1/health/live", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Eventify backend is running",
    data: {
      status: "UP",
    },
  });
});

export default app;