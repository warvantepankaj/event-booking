import { z } from "zod";

// MongoDB ObjectId validation
const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid booking ID");

// Create payment order
export const createPaymentOrderSchema = z.object({
  body: z.strictObject({
    bookingId: objectIdSchema,
  }),
});

// Verify Razorpay payment
export const verifyPaymentSchema = z.object({
  body: z.strictObject({
    bookingId: objectIdSchema,

    razorpayOrderId: z
      .string()
      .trim()
      .max(100)
      .regex(
        /^order_[a-zA-Z0-9]+$/,
        "Invalid Razorpay order ID",
      ),

    razorpayPaymentId: z
      .string()
      .trim()
      .max(100)
      .regex(
        /^pay_[a-zA-Z0-9]+$/,
        "Invalid Razorpay payment ID",
      ),

    razorpaySignature: z
      .string()
      .regex(
        /^[a-fA-F0-9]{64}$/,
        "Invalid Razorpay payment signature",
      ),
  }),
});

// Get payment status
export const getPaymentStatusSchema = z.object({
  params: z.strictObject({
    bookingId: objectIdSchema,
  }),
});

// Request types
export type CreatePaymentOrderRequest = z.infer<
  typeof createPaymentOrderSchema
>;

export type VerifyPaymentRequest = z.infer<
  typeof verifyPaymentSchema
>;

export type GetPaymentStatusRequest = z.infer<
  typeof getPaymentStatusSchema
>;