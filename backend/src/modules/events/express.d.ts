import type { UserRole } from "../modules/users/user.types.js";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role: UserRole;
      };
    }
  }
}

declare module "express-session" {
  interface SessionData {
    userId?: string;
    authenticatedAt?: number;
  }
}

export {};