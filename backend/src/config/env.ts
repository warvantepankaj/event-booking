import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),

  PORT: z.coerce
    .number()
    .int()
    .min(1)
    .max(65535)
    .default(5000),

  MONGODB_URI: z
    .string()
    .trim()
    .min(1, "MongoDB connection string is required")
    .refine(
      (uri) =>
        uri.startsWith("mongodb://") ||
        uri.startsWith("mongodb+srv://"),
      "Invalid MongoDB connection string"
    ),

  MONGODB_DB_NAME: z
    .string()
    .min(1, "MongoDB database name is required")
    .regex(
      /^[a-zA-Z0-9_-]+$/,
      "Invalid database name"
    ),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error("Invalid environment configuration:");

  for (const issue of parsedEnv.error.issues) {
    console.error(`${issue.path.join(".")}: ${issue.message}`);
  }

  process.exit(1);
}

export const env = parsedEnv.data;
