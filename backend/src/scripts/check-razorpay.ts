import "dotenv/config";

import { getRazorpayClient } from "../config/razorpay.js";

const checkRazorpayConnection = async (): Promise<void> => {
  try {
    const razorpay = getRazorpayClient();

    const orders = await razorpay.orders.all({
      count: 1,
    });

    console.log("Razorpay connection successful");
    console.log("Mode: TEST");
    console.log("Orders returned:", orders.items.length);
  } catch (error: unknown) {
    console.error("Razorpay connection failed");

    if (error instanceof Error) {
      console.error(error.message);
    }

    process.exitCode = 1;
  }
};

void checkRazorpayConnection();