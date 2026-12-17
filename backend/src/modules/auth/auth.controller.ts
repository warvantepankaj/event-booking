import type { RequestHandler } from "express";

import { registerUser } from "./auth.service.js";

import type {
  RegisterRequest,
} from "./auth.validation.js";

export const registerController: RequestHandler =
  async (_req, res): Promise<void> => {
    const validatedData: RegisterRequest =
      res.locals.validated;

    const user = await registerUser(
      validatedData.body
    );

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: user,
    });
  };