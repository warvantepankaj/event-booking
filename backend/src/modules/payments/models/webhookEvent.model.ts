import { Schema, model } from "mongoose";

import type { InferSchemaType } from "mongoose";

import {
  PaymentProvider,
  WebhookProcessingStatus,
} from "../payment.types.js";

const webhookEventSchema = new Schema(
  {
    provider: {
      type: String,
      enum: Object.values(PaymentProvider),
      required: true,
      default: PaymentProvider.RAZORPAY,
      immutable: true,
    },

    eventId: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      immutable: true,
    },

    eventType: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      immutable: true,
    },

    razorpayOrderId: {
      type: String,
      trim: true,
      immutable: true,
    },

    razorpayPaymentId: {
      type: String,
      trim: true,
      immutable: true,
    },

    razorpayRefundId: {
      type: String,
      trim: true,
      immutable: true,
    },

    status: {
      type: String,
      enum: Object.values(WebhookProcessingStatus),
      required: true,
      default: WebhookProcessingStatus.RECEIVED,
    },

    attempts: {
      type: Number,
      required: true,
      default: 0,
      min: 0,

      validate: {
        validator: Number.isSafeInteger,
        message: "Attempts must be a non-negative integer",
      },
    },

    lastError: {
      type: String,
      trim: true,
      maxlength: 1000,
    },

    processingStartedAt: {
      type: Date,
    },

    processedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate webhook records
webhookEventSchema.index(
  {
    provider: 1,
    eventId: 1,
  },
  {
    unique: true,
  }
);

// Find pending or failed webhook events
webhookEventSchema.index({
  status: 1,
  updatedAt: 1,
});

// Find webhook history for a payment
webhookEventSchema.index({
  razorpayPaymentId: 1,
  createdAt: -1,
});

export type WebhookEvent = InferSchemaType<
  typeof webhookEventSchema
>;

export const WebhookEventModel = model(
  "WebhookEvent",
  webhookEventSchema
);