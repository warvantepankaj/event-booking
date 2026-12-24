import { Schema, model } from "mongoose";

import type { InferSchemaType } from "mongoose";

import {
  PaymentStatus,
  PaymentCurrency,
} from "../payment.types.js";

const paymentSchema = new Schema(
  {
    paymentOrderId: {
      type: Schema.Types.ObjectId,
      ref: "PaymentOrder",
      required: true,
      immutable: true,
    },

    razorpayPaymentId: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      immutable: true,
    },

    amountInPaise: {
      type: Number,
      required: true,
      min: 100,
      immutable: true,

      validate: {
        validator: Number.isSafeInteger,
        message: "Payment amount must be a safe integer in paise",
      },
    },

    currency: {
      type: String,
      enum: Object.values(PaymentCurrency),
      required: true,
      default: PaymentCurrency.INR,
      immutable: true,
    },

    status: {
      type: String,
      enum: Object.values(PaymentStatus),
      required: true,
      default: PaymentStatus.CREATED,
    },

    method: {
      type: String,
      trim: true,
      lowercase: true,
    },

    errorCode: {
      type: String,
      trim: true,
    },

    errorDescription: {
      type: String,
      trim: true,
    },

    amountRefundedInPaise: {
      type: Number,
      required: true,
      default: 0,
      min: 0,

      validate: {
        validator: Number.isSafeInteger,
        message: "Refund amount must be a safe integer in paise",
      },
    },

    capturedAt: {
      type: Date,
    },

    requiresReconciliation: {
  type: Boolean,
  required: true,
  default: false,
},
  },
  {
    timestamps: true,
  }
);

// Prevent refund amount from exceeding payment amount
paymentSchema.pre("validate", function () {
  if (this.amountRefundedInPaise > this.amountInPaise) {
    this.invalidate(
      "amountRefundedInPaise",
      "Refund amount cannot exceed payment amount"
    );
  }
});

// Prevent duplicate Razorpay payment records
paymentSchema.index(
  { razorpayPaymentId: 1 },
  { unique: true }
);

// Fetch payment attempts for an order
paymentSchema.index({
  paymentOrderId: 1,
  createdAt: -1,
});

// Find payments requiring manual reconciliation
paymentSchema.index({
  requiresReconciliation: 1,
  createdAt: -1,
});

export type Payment = InferSchemaType<
  typeof paymentSchema
>;

export const PaymentModel = model(
  "Payment",
  paymentSchema
);