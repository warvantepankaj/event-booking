import session from "express-session";
import MongoStore from "connect-mongo";

import { env } from "./env.js";

export const SESSION_COOKIE_NAME = "eventify.sid";

export const sessionMiddleware = session({
  name: SESSION_COOKIE_NAME,

  secret: env.SESSION_SECRET,

  store: MongoStore.create({
    mongoUrl: env.MONGODB_URI,
    dbName: env.MONGODB_DB_NAME,
    collectionName: "sessions",
    ttl: Math.ceil(
      env.SESSION_IDLE_TTL_MS / 1000
    ),
  }),

  resave: false,

  saveUninitialized: false,

  rolling: true,

  cookie: {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: env.SESSION_IDLE_TTL_MS,
    path: "/",
  },
});