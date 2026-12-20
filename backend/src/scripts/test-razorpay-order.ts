import "dotenv/config";

import { randomUUID } from "node:crypto";

import RazorpayService from "../modules/payments/services/razorpay.service.js";

const testRazorpayOrder = async (): Promise<void> => {
  try {
    const receipt =
      `evt_${randomUUID().replaceAll("-", "")}`;

    console.log("Creating Razorpay test order...");

    const order = await RazorpayService.createOrder({
      amountInPaise: 50000,
      receipt,
    });

    console.log("Order created successfully");

    console.log({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      status: order.status,
      receipt: order.receipt,
    });

    console.log("Fetching created order...");

    const fetchedOrder =
      await RazorpayService.fetchOrder(order.id);

    if (
      fetchedOrder.id !== order.id ||
      Number(fetchedOrder.amount) !== 50000 ||
      fetchedOrder.currency !== "INR" ||
      fetchedOrder.receipt !== receipt
    ) {
      throw new Error("Order verification failed");
    }

    console.log("Order verification successful");
    console.log("Razorpay integration test passed");
  } catch (error: unknown) {
    console.error("Razorpay integration test failed");

    if (error instanceof Error) {
      console.error(error.message);
    }

    process.exitCode = 1;
  }
};

void testRazorpayOrder();