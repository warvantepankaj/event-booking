import "dotenv/config";
import { z } from "zod";

const envSchema = z
  .object({
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),

    PORT: z.coerce.number().int().min(1).max(65535).default(5000),

    MONGODB_URI: z
      .string()
      .trim()
      .min(1, "MongoDB connection string is required")
      .refine(
        (uri) =>
          uri.startsWith("mongodb://") || uri.startsWith("mongodb+srv://"),
        "Invalid MongoDB connection string",
      ),

    MONGODB_DB_NAME: z
      .string()
      .min(1, "MongoDB database name is required")
      .regex(/^[a-zA-Z0-9_-]+$/, "Invalid database name"),

    SESSION_SECRET: z
      .string()
      .min(32, "Session secret must contain at least 32 characters"),

    SESSION_IDLE_TTL_MS: z.coerce.number().int().positive().default(86400000),

    SESSION_ABSOLUTE_TTL_MS: z.coerce
      .number()
      .int()
      .positive()
      .default(604800000),

    CLIENT_ORIGIN: z
      .string()
      .trim()
      .url()
      .refine((value) => {
        try {
          const url = new URL(value);

          return (
            ["http:", "https:"].includes(url.protocol) && url.origin === value
          );
        } catch {
          return false;
        }
      }, "CLIENT_ORIGIN must be a valid HTTP or HTTPS origin"),
    RAZORPAY_KEY_ID: z.string().trim().optional(),

    RAZORPAY_KEY_SECRET: z.string().trim().optional(),
    RAZORPAY_WEBHOOK_SECRET: z.string().optional(),

    BOOKING_EXPIRY_MINUTES: z.coerce.number().int().min(1).max(60).default(15),
  })
  .refine((data) => data.SESSION_IDLE_TTL_MS <= data.SESSION_ABSOLUTE_TTL_MS, {
    message: "Idle session lifetime cannot exceed absolute lifetime",
    path: ["SESSION_IDLE_TTL_MS"],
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
