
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
    },

    description: {
      type: String,
      required: true,
      trim: true,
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

    status: {
      type: String,
      enum: Object.values(EventStatus),
      default: EventStatus.DRAFT,
    },

    createdBy: {
      // type: Schema.Types.ObjectId,
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

const Event = mongoose.model<IEvent>("Event", eventSchema);

export default Event;
