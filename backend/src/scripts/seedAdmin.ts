import "dotenv/config";
import { z } from "zod";

import {
  connectDB,
  disconnectDB,
} from "../config/database.js";

import { User } from "../modules/users/user.model.js";
import { hashPassword } from "../utils/password.js";

const adminSchema = z.object({
  ADMIN_NAME: z.string().trim().min(2).max(100),

  ADMIN_EMAIL: z
    .string()
    .trim()
    .toLowerCase()
    .max(254)
    .email(),

  ADMIN_PASSWORD: z.string().min(8).max(128),
});

const seedAdmin = async (): Promise<void> => {
  const result = adminSchema.safeParse(process.env);

  if (!result.success) {
    console.error("Invalid administrator configuration");

    for (const issue of result.error.issues) {
      console.error(
        `${issue.path.join(".")}: ${issue.message}`
      );
    }

    process.exitCode = 1;
    return;
  }

  const {
    ADMIN_NAME,
    ADMIN_EMAIL,
    ADMIN_PASSWORD,
  } = result.data;

  try {
    await connectDB();

    await User.init();

    const existingUser = await User.findOne({
      email: ADMIN_EMAIL,
    });

    if (existingUser) {
      if (existingUser.role === "ADMIN") {
        console.log("Administrator already exists");
        return;
      }

      console.error(
        "Email belongs to an existing non-admin account"
      );

      process.exitCode = 1;
      return;
    }

    const passwordHash = await hashPassword(
      ADMIN_PASSWORD
    );

    await User.create({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      passwordHash,
      role: "ADMIN",
    });

    console.log("Administrator created successfully");
  } finally {
    await disconnectDB();
  }
};

seedAdmin().catch((error: unknown) => {
  console.error(
    "Administrator creation failed:",
    error instanceof Error ? error.name : "Unknown error"
  );

  process.exitCode = 1;
});