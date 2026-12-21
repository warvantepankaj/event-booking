import { env } from "./config/env.js";

import app from "./app.js";

import {
  connectDB,
  disconnectDB,
} from "./config/database.js";

import { User } from "./modules/users/user.model.js";

import Event from "./modules/events/event.modal.js";

import { BookingModel } from
  "./modules/bookings/models/booking.model.js";

import { PaymentOrderModel } from
  "./modules/payments/models/paymentOrder.model.js";

import { PaymentModel } from
  "./modules/payments/models/payment.model.js";

import { WebhookEventModel } from
  "./modules/payments/models/webhookEvent.model.js";

import {
  startBookingExpirationJob,
  stopBookingExpirationJob,
} from "./jobs/bookingExpiration.job.js";

const startServer = async (): Promise<void> => {
  try {
    // Connect MongoDB
    await connectDB();

    // Initialize database models
    await Promise.all([
      User.init(),
      Event.init(),
      BookingModel.init(),
      PaymentOrderModel.init(),
      PaymentModel.init(),
      WebhookEventModel.init(),
    ]);

    console.log("Database models initialized");

    // Start HTTP server
    const server = app.listen(env.PORT, () => {
      console.log(`Environment: ${env.NODE_ENV}`);

      console.log(
        `Eventify backend running on port ${env.PORT}`
      );

      // Start background jobs
      startBookingExpirationJob();
    });

    let isShuttingDown = false;

    // Graceful shutdown
    const shutdown = (
      signal: string,
      exitCode = 0
    ): void => {
      if (isShuttingDown) {
        return;
      }

      isShuttingDown = true;

      console.log(
        `${signal} received. Shutting down...`
      );

      const timeout = setTimeout(() => {
        console.error("Graceful shutdown timed out");
        process.exit(1);
      }, 10000);

      // Stop scheduling new expiration jobs
      const stopJobs = stopBookingExpirationJob();

      // Stop accepting new HTTP requests
      server.close(async (error) => {
        try {
          // Wait for active jobs
          await stopJobs;

          // Disconnect MongoDB
          await disconnectDB();

          clearTimeout(timeout);

          if (error) {
            throw error;
          }

          console.log("Server closed successfully");

          process.exit(exitCode);

        } catch (shutdownError) {
          clearTimeout(timeout);

          console.error("Error during shutdown", {
            errorName:
              shutdownError instanceof Error
                ? shutdownError.name
                : "UnknownError",
          });

          process.exit(1);
        }
      });
    };

    // Handle HTTP server errors
    server.on("error", (error: Error) => {
      console.error("HTTP server error:", error.name);

      shutdown("HTTP_SERVER_ERROR", 1);
    });

    // Handle operating system signals
    process.on("SIGINT", () => shutdown("SIGINT"));

    process.on("SIGTERM", () => shutdown("SIGTERM"));

  } catch (error) {
    console.error(
      "Application startup failed:",
      error instanceof Error
        ? error.message
        : "Unknown error"
    );

    try {
      await disconnectDB();
    } catch {
      console.error("Database cleanup failed");
    }

    process.exit(1);
  }
};

void startServer();