import { env } from "./config/env.js";
import app from "./app.js";
import { connectDB, disconnectDB } from "./config/database.js";
import { User } from "./modules/users/user.model.js";

const startServer = async (): Promise<void> => {
  try {
    await connectDB();
    await User.init();

    console.log("User model initialized");
    const server = app.listen(env.PORT, () => {
      console.log(`Environment: ${env.NODE_ENV}`);
      console.log(`Eventify backend running on port ${env.PORT}`);
    });

    let isShuttingDown = false;

    const shutdown = (signal: string): void => {
      if (isShuttingDown) return;

      isShuttingDown = true;

      console.log(`${signal} received. Shutting down...`);

      const timeout = setTimeout(() => {
        console.error("Graceful shutdown timed out");
        process.exit(1);
      }, 10000);

      server.close(async (error) => {
        try {
          if (error) throw error;

          await disconnectDB();

          clearTimeout(timeout);

          console.log("Server closed successfully");
          process.exit(0);
        } catch {
          clearTimeout(timeout);

          console.error("Error during shutdown");
          process.exit(1);
        }
      });
    };

    server.on("error", async (error: Error) => {
      console.error("HTTP server error:", error.name);

      try {
        await disconnectDB();
      } finally {
        process.exit(1);
      }
    });

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (error) {
    console.error(
      "Application startup failed:",
      error instanceof Error ? error.message : "Unknown error",
    );

    process.exit(1);
  }
};

void startServer();
