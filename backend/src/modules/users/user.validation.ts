import { z } from "zod";

export const updateProfileSchema = z.object({
  body: z.strictObject({
    name: z
      .string()
      .trim()
      .min(2, "Name must contain at least 2 characters")
      .max(100, "Name cannot exceed 100 characters"),
  }),
});

export type UpdateProfileInput =
  z.infer<typeof updateProfileSchema>["body"];

export type UpdateProfileRequest =
  z.infer<typeof updateProfileSchema>;