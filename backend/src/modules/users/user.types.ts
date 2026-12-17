export const USER_ROLES = [
  "CUSTOMER",
  "ORGANIZER",
  "ADMIN",
] as const;

export type UserRole =
  (typeof USER_ROLES)[number];

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}