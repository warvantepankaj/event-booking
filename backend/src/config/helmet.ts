import helmet from "helmet";

import { env } from "./env.js";

export const helmetMiddleware = helmet({
  strictTransportSecurity:
    env.NODE_ENV === "production"
      ? {
          maxAge: 31536000,
          includeSubDomains: false,
        }
      : false,
});