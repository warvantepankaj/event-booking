import Razorpay from "razorpay";
import { z } from "zod";

import { env } from "./env.js";
import { AppError } from "../errors/AppError.js";

// Razorpay Test Mode configuration validation
const razorpayConfigSchema = z.object({
  key_id: z
    .string()
    .trim()
    .regex(
      /^rzp_test_[a-zA-Z0-9]+$/,
      "A valid Razorpay Test Mode key ID is required"
    ),

  key_secret: z
    .string()
    .trim()
    .min(1, "Razorpay key secret is required"),
});

let razorpayClient: Razorpay | undefined;

// Create and reuse a single Razorpay client
export const getRazorpayClient = (): Razorpay => {
  if (razorpayClient) {
    return razorpayClient;
  }

  const result = razorpayConfigSchema.safeParse({
    key_id: env.RAZORPAY_KEY_ID,
    key_secret: env.RAZORPAY_KEY_SECRET,
  });

  if (!result.success) {
    throw new AppError(
      503,
      "PAYMENT_CONFIGURATION_ERROR",
      "Payment service is currently unavailable"
    );
  }

  razorpayClient = new Razorpay({
    key_id: result.data.key_id,
    key_secret: result.data.key_secret,
  });

  return razorpayClient;
};