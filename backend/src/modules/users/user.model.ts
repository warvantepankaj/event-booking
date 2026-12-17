import { Schema, model } from "mongoose";
import type {
  InferSchemaType,
  HydratedDocument,
} from "mongoose";

import { USER_ROLES } from "./user.types.js";

const userSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
      unique: true,
    },

    passwordHash: {
      type: String,
      required: true,
      select: false,
    },

    role: {
      type: String,
      enum: USER_ROLES,
      default: "CUSTOMER",
      required: true,
    },
  },
  {
    timestamps: true,
    collection: "users",
  }
);

export type UserData =
  InferSchemaType<typeof userSchema>;

export type UserDocument =
  HydratedDocument<UserData>;

export const User = model("User", userSchema);