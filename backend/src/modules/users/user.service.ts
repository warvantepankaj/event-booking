import { User } from "./user.model.js";

import {
  toPublicUser,
} from "./user.mapper.js";

import type {
  PublicUser,
} from "./user.types.js";

import type {
  UpdateProfileInput,
} from "./user.validation.js";

import {
  AppError,
} from "../../errors/AppError.js";

export const updateUserProfile = async (
  userId: string,
  input: UpdateProfileInput
): Promise<PublicUser> => {
  const updatedUser = await User.findByIdAndUpdate(
    userId,
    {
      $set: {
        name: input.name,
      },
    },
    {
      returnDocument: "after",
      runValidators: true,
    }
  );

  if (!updatedUser) {
    throw new AppError(
      404,
      "USER_NOT_FOUND",
      "User account not found"
    );
  }

  return toPublicUser(updatedUser);
};