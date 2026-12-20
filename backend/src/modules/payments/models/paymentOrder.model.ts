import {
  Schema,
  model,
} from "mongoose";

import type {
  InferSchemaType,
} from "mongoose";

import {
  PaymentOrderStatus,
  PaymentProvider,
  PaymentCurrency,
} from "../payment.types.js";

const paymentOrderSchema = new Schema(
  {
    bookingId: {
      type: Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
      immutable: true,
    },

    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      immutable: true,
    },

    provider: {
      type: String,
      enum: Object.values(PaymentProvider),
      required: true,
      default: PaymentProvider.RAZORPAY,
      immutable: true,
    },

    razorpayOrderId: {
      type: String,
      trim: true,
      minlength: 1,
    },

    receipt: {
      type: String,
      required: true,
      trim: true,
      maxlength: 40,
      match: /^[a-zA-Z0-9_-]+$/,
      immutable: true,
    },

    amountInPaise: {
      type: Number,
      required: true,
      min: 100,
      immutable: true,

      validate: {
        validator: Number.isSafeInteger,
        message: "Amount must be a safe integer in paise",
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
      enum: Object.values(PaymentOrderStatus),
      required: true,
      default: PaymentOrderStatus.PENDING,
    },
  },
  {
    timestamps: true,
  }
);

// One payment order per booking
paymentOrderSchema.index(
  { bookingId: 1 },
  { unique: true }
);

// Unique internal receipt
paymentOrderSchema.index(
  { receipt: 1 },
  { unique: true }
);

// Unique Razorpay order ID when available
paymentOrderSchema.index(
  { razorpayOrderId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      razorpayOrderId: { $type: "string" },
    },
  }
);

// Fetch a customer's payment orders by creation date
paymentOrderSchema.index({
  userId: 1,
  createdAt: -1,
});

export type PaymentOrder = InferSchemaType<
  typeof paymentOrderSchema
>;

export const PaymentOrderModel = model(
  "PaymentOrder",
  paymentOrderSchema
);