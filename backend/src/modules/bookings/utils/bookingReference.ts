import { randomBytes } from "node:crypto";

export const generateBookingReference = (): string => {
  const year = new Date().getUTCFullYear();

  const randomPart = randomBytes(6)
    .toString("hex")
    .toUpperCase();

  return `EVT-${year}-${randomPart}`;
};