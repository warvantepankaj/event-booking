import type { RequestHandler } from "express";
import { AppError } from "../../errors/AppError.js";

import { registerUser, loginUser } from "./auth.service.js";

import type { RegisterRequest, LoginRequest } from "./auth.validation.js";
import {
  regenerateSession,
  saveSession,
  destroySession,
  clearSessionCookie,
} from "../../utils/session.js";

export const registerController: RequestHandler = async (
  _req,
  res,
): Promise<void> => {
  const validatedData: RegisterRequest = res.locals.validated;

  const user = await registerUser(validatedData.body);

  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: user,
  });
};

export const loginController: RequestHandler = async (
  req,
  res,
): Promise<void> => {
  const validatedData: LoginRequest = res.locals.validated;

  const user = await loginUser(validatedData.body);

  await regenerateSession(req);

  req.session.userId = user.id;

  req.session.authenticatedAt = Date.now();

  await saveSession(req);

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: user,
  });
};

export const logoutController: RequestHandler = async (
  req,
  res,
): Promise<void> => {
  await destroySession(req);

  clearSessionCookie(res);

  res.status(200).json({
    success: true,
    message: "Logout successful",
  });
};

export const getCurrentUserController: RequestHandler = (req, res): void => {
  if (!req.user) {
    throw new AppError(401, "UNAUTHENTICATED", "Authentication required");
  }

  const { id, name, email, role } = req.user;

  res.set("Cache-Control", "no-store");

  res.status(200).json({
    success: true,
    message: "Authenticated user retrieved successfully",
    data: {
      id,
      name,
      email,
      role,
    },
  });
};
