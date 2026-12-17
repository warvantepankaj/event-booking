import type {
  UserDocument,
} from "./user.model.js";

import type {
  PublicUser,
} from "./user.types.js";

export const toPublicUser = (
  user: UserDocument
): PublicUser => {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
};