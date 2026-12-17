import mongoose from "mongoose";
import { env } from "./env.js";

export const connectDB = async (): Promise<void> => {
  await mongoose.connect(env.MONGODB_URI, {
    dbName: env.MONGODB_DB_NAME,
    serverSelectionTimeoutMS: 10000,
  });

  console.log("MongoDB connected successfully");
  console.log(`Database: ${mongoose.connection.name}`);
};

export const disconnectDB = async (): Promise<void> => {
  await mongoose.disconnect();

  console.log("MongoDB disconnected successfully");
};

mongoose.connection.on("disconnected", () => {
  console.warn("MongoDB connection disconnected");
});

mongoose.connection.on("reconnected", () => {
  console.log("MongoDB connection re-established");
});

mongoose.connection.on("error", (error: Error) => {
  console.error("MongoDB connection error:", error.name);
});
