import { Schema, model } from "mongoose";

import type { InferSchemaType } from "mongoose";

import {
  BookingStatus,
  BookingType,
  BookingCurrency,
} from "../booking.types.js";

const bookingSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      immutable: true,
    },

    eventId: {
      type: Schema.Types.ObjectId,
      ref: "Event",
      required: true,
      immutable: true,
    },

    bookingReference: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      maxlength: 40,
      immutable: true,
    },

    bookingType: {
      type: String,
      enum: Object.values(BookingType),
      required: true,
      immutable: true,
    },

    quantity: {
      type: Number,
      required: true,
      default: 1,
      min: 1,
      max: 10,
      immutable: true,

      validate: {
        validator: Number.isSafeInteger,
        message: "Quantity must be a safe integer",
      },
    },

    unitPriceInPaise: {
      type: Number,
      required: true,
      min: 0,
      immutable: true,

      validate: {
        validator: Number.isSafeInteger,
        message: "Unit price must be a safe integer",
      },
    },

    amountInPaise: {
      type: Number,
      required: true,
      min: 0,
      immutable: true,

      validate: {
        validator: Number.isSafeInteger,
        message: "Booking amount must be a safe integer",
      },
    },

    currency: {
      type: String,
      enum: Object.values(BookingCurrency),
      required: true,
      default: BookingCurrency.INR,
      immutable: true,
    },

    status: {
      type: String,
      enum: Object.values(BookingStatus),
      required: true,
    },

    expiresAt: {
      type: Date,
    },

    confirmedAt: {
      type: Date,
    },

    cancelledAt: {
      type: Date,
    },

    cancellationReason: {
      type: String,
      trim: true,
      maxlength: 500,
    },
  },
  {
    timestamps: true,
  }
);

// Validate booking business rules
bookingSchema.pre("validate", function () {
  const expectedAmount =
    this.unitPriceInPaise * this.quantity;

  if (
    !Number.isSafeInteger(expectedAmount) ||
    this.amountInPaise !== expectedAmount
  ) {
    this.invalidate(
      "amountInPaise",
      "Booking amount must equal unit price multiplied by quantity"
    );
  }

  if (
    this.bookingType === BookingType.FREE &&
    this.amountInPaise !== 0
  ) {
    this.invalidate(
      "amountInPaise",
      "Free bookings must have zero amount"
    );
  }

  if (
    this.bookingType === BookingType.PAID &&
    this.amountInPaise < 100
  ) {
    this.invalidate(
      "amountInPaise",
      "Paid bookings must have a minimum amount of 100 paise"
    );
  }

  if (
    this.bookingType === BookingType.FREE &&
    (
      this.status === BookingStatus.PENDING_PAYMENT ||
      this.status === BookingStatus.EXPIRED
    )
  ) {
    this.invalidate(
      "status",
      "Free bookings cannot have a payment reservation status"
    );
  }

  if (
    this.status === BookingStatus.PENDING_PAYMENT &&
    !this.expiresAt
  ) {
    this.invalidate(
      "expiresAt",
      "Pending bookings require an expiration time"
    );
  }

  if (
    this.status === BookingStatus.CONFIRMED &&
    !this.confirmedAt
  ) {
    this.invalidate(
      "confirmedAt",
      "Confirmed bookings require a confirmation time"
    );
  }

  if (
    this.status === BookingStatus.CANCELLED &&
    !this.cancelledAt
  ) {
    this.invalidate(
      "cancelledAt",
      "Cancelled bookings require a cancellation time"
    );
  }
});

// Unique booking reference
bookingSchema.index(
  { bookingReference: 1 },
  { unique: true }
);

// Prevent duplicate active bookings
bookingSchema.index(
  {
    userId: 1,
    eventId: 1,
  },
  {
    unique: true,

    partialFilterExpression: {
      status: {
        $in: [
          BookingStatus.PENDING_PAYMENT,
          BookingStatus.CONFIRMED,
        ],
      },
    },
  }
);

// Customer booking history
bookingSchema.index({
  userId: 1,
  createdAt: -1,
});

// Organizer event booking management
bookingSchema.index({
  eventId: 1,
  status: 1,
  createdAt: -1,
});

// Expiration worker
bookingSchema.index({
  status: 1,
  expiresAt: 1,
});

export type Booking = InferSchemaType<
  typeof bookingSchema
>;

export const BookingModel = model(
  "Booking",
  bookingSchema
);