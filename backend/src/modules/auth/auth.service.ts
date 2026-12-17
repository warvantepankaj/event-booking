import mongoose from "mongoose";

import { User } from "../users/user.model.js";
import { toPublicUser } from "../users/user.mapper.js";

import type { PublicUser } from "../users/user.types.js";
import type { RegisterInput,LoginInput } from "./auth.validation.js";

import { hashPassword,verifyPassword } from "../../utils/password.js";
import { AppError } from "../../errors/AppError.js";

export const registerUser = async (
  input: RegisterInput,
): Promise<PublicUser> => {
  const { name, email, password, role } = input;

  if (role !== "CUSTOMER" && role !== "ORGANIZER") {
    throw new AppError(
      400,
      "INVALID_REGISTRATION_ROLE",
      "This role cannot be assigned through public registration",
    );
  }

  const existingUser = await User.exists({ email });

  if (existingUser) {
    throw new AppError(
      409,
      "EMAIL_ALREADY_EXISTS",
      "An account with this email already exists",
    );
  }

  const passwordHash = await hashPassword(password);

  try {
    const user = await User.create({
      name,
      email,
      passwordHash,
      role,
    });

    return toPublicUser(user);
  } catch (error) {
    if (
      error instanceof mongoose.mongo.MongoServerError &&
      error.code === 11000
    ) {
      throw new AppError(
        409,
        "EMAIL_ALREADY_EXISTS",
        "An account with this email already exists",
      );
    }

    throw error;
  }
};

export const loginUser = async (
  input: LoginInput
): Promise<PublicUser> => {
  const { email, password } = input;

  const user = await User.findOne({
    email,
  }).select("+passwordHash");

  if (!user) {
    throw new AppError(
      401,
      "INVALID_CREDENTIALS",
      "Invalid email or password"
    );
  }

  const isPasswordValid = await verifyPassword(
    password,
    user.passwordHash
  );

  if (!isPasswordValid) {
    throw new AppError(
      401,
      "INVALID_CREDENTIALS",
      "Invalid email or password"
    );
  }

  return toPublicUser(user);
};
