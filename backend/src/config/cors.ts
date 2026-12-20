import cors from "cors";

import type { CorsOptions } from "cors";

import { env } from "./env.js";

const corsOptions: CorsOptions = {
  origin: env.CLIENT_ORIGIN,

  credentials: true,

  methods: [
    "GET",
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
    "OPTIONS",
  ],

  allowedHeaders: [
  "Content-Type",
  "Authorization",
  "X-CSRF-Token",
],

  maxAge: 600,

  optionsSuccessStatus: 204,
};

export const corsMiddleware = cors(corsOptions);