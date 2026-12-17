import { z } from "zod";

export const registerSchema = z.object({
  body: z.strictObject({
    name: z
      .string()
      .trim()
      .min(2)
      .max(100),

    email: z
      .string()
      .trim()
      .toLowerCase()
      .max(254)
      .email("Invalid email address"),

    password: z
      .string()
      .min(15)
      .max(128),

    role: z
      .enum(["CUSTOMER", "ORGANIZER"])
      .default("CUSTOMER"),
  }),
});

export type RegisterInput =
  z.infer<typeof registerSchema>["body"];

export type RegisterRequest =
  z.infer<typeof registerSchema>;