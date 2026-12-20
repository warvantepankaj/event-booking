import mongoose, { Schema } from "mongoose";

import {
  type IEvent,
  EventCategory,
  EventMode,
  EventStatus,
} from "./event.types.js";

const eventSchema = new Schema<IEvent>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 150,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 5000,
    },

    category: {
      type: String,
      enum: Object.values(EventCategory),
      required: true,
    },

    coverImageUrl: {
      type: String,
      trim: true,
    },

    startAt: {
      type: Date,
      required: true,
    },

    endAt: {
      type: Date,
      required: true,
    },

    mode: {
      type: String,
      enum: Object.values(EventMode),
      required: true,
    },

    venue: {
      type: String,
      trim: true,
      maxlength: 300,
      required: function (this: IEvent) {
        return this.mode === EventMode.OFFLINE;
      },
    },

    meetingUrl: {
      type: String,
      trim: true,
      required: function (this: IEvent) {
        return this.mode === EventMode.ONLINE;
      },
    },

    priceInPaise: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isSafeInteger,
        message: "Price must be a safe integer",
      },
    },

    currency: {
      type: String,
      default: "INR",
      immutable: true,
    },

    capacity: {
      type: Number,
      required: true,
      min: 1,

      validate: {
        validator: Number.isSafeInteger,
        message: "Capacity must be a positive safe integer",
      },
    },

    reservedSeats: {
      type: Number,
      required: true,
      default: 0,
      min: 0,

      validate: {
        validator: Number.isSafeInteger,
        message: "Reserved seats must be a non-negative safe integer",
      },
    },

    status: {
      type: String,
      enum: Object.values(EventStatus),
      default: EventStatus.DRAFT,
      required: true,
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      immutable: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// Database indexes
eventSchema.index({ createdBy: 1, createdAt: -1 });

eventSchema.index({ status: 1, startAt: 1 });

const Event = mongoose.model<IEvent>("Event", eventSchema);

export default Event;
