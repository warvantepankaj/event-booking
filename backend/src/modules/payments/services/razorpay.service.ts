import {
  createHmac,
  timingSafeEqual,
} from "node:crypto";

import { getRazorpayClient } from "../../../config/razorpay.js";
import { env } from "../../../config/env.js";
import { AppError } from "../../../errors/AppError.js";

import { PaymentCurrency } from "../payment.types.js";

import type {
  CreateRazorpayOrderDTO,
  VerifyPaymentSignatureDTO,
  VerifyWebhookSignatureDTO,
} from "../payment.types.js";

class RazorpayService {

  // Handle Razorpay API errors
  private handleRazorpayError(error: unknown): never {
    if (error instanceof AppError) {
      throw error;
    }

    const statusCode =
      typeof error === "object" &&
      error !== null &&
      "statusCode" in error
        ? error.statusCode
        : undefined;

    if (statusCode === 429) {
      throw new AppError(
        503,
        "PAYMENT_GATEWAY_BUSY",
        "Payment gateway is busy. Please try again later."
      );
    }

    if (statusCode === 401 || statusCode === 403) {
      throw new AppError(
        503,
        "PAYMENT_CONFIGURATION_ERROR",
        "Payment service is currently unavailable"
      );
    }

    throw new AppError(
      502,
      "PAYMENT_GATEWAY_ERROR",
      "Unable to communicate with payment gateway"
    );
  }

  // Create Razorpay order
  async createOrder(data: CreateRazorpayOrderDTO) {
    const { amountInPaise, receipt } = data;

    if (
      !Number.isSafeInteger(amountInPaise) ||
      amountInPaise < 100
    ) {
      throw new AppError(
        400,
        "INVALID_PAYMENT_AMOUNT",
        "Payment amount must be at least 100 paise"
      );
    }

    if (!/^[a-zA-Z0-9_-]{1,40}$/.test(receipt)) {
      throw new AppError(
        400,
        "INVALID_PAYMENT_RECEIPT",
        "Invalid payment receipt"
      );
    }

    try {
      const razorpay = getRazorpayClient();

      const order = await razorpay.orders.create({
        amount: amountInPaise,
        currency: PaymentCurrency.INR,
        receipt,
        partial_payment: false,
      });

      return order;
    } catch (error) {
      this.handleRazorpayError(error);
    }
  }

  // Fetch Razorpay order details
  async fetchOrder(razorpayOrderId: string) {
    if (!/^order_[a-zA-Z0-9]+$/.test(razorpayOrderId)) {
      throw new AppError(
        400,
        "INVALID_RAZORPAY_ORDER_ID",
        "Invalid Razorpay order ID"
      );
    }

    try {
      const razorpay = getRazorpayClient();

      const order = await razorpay.orders.fetch(
        razorpayOrderId
      );

      return order;
    } catch (error) {
      this.handleRazorpayError(error);
    }
  }

  // Find an existing Razorpay order using its receipt
async findOrderByReceipt(receipt: string) {
  if (!/^[a-zA-Z0-9_-]{1,40}$/.test(receipt)) {
    throw new AppError(
      400,
      "INVALID_PAYMENT_RECEIPT",
      "Invalid payment receipt",
    );
  }

  try {
    const razorpay = getRazorpayClient();

    const options = {
      receipt,
      count: 100,
    };

    const result = await razorpay.orders.all(options);

    const matchingOrders = result.items.filter(
      (order) => order.receipt === receipt,
    );

    if (matchingOrders.length > 1) {
      throw new AppError(
        409,
        "PAYMENT_RECONCILIATION_REQUIRED",
        "Multiple payment orders require reconciliation",
      );
    }

    return matchingOrders[0] ?? null;
  } catch (error) {
    this.handleRazorpayError(error);
  }
}

// Fetch payment attempts associated with an order
async fetchOrderPayments(razorpayOrderId: string) {
  if (!/^order_[a-zA-Z0-9]+$/.test(razorpayOrderId)) {
    throw new AppError(
      400,
      "INVALID_RAZORPAY_ORDER_ID",
      "Invalid Razorpay order ID",
    );
  }

  try {
    const razorpay = getRazorpayClient();

    return await razorpay.orders.fetchPayments(
      razorpayOrderId,
    );
  } catch (error) {
    this.handleRazorpayError(error);
  }
}


  // Fetch Razorpay payment details
  async fetchPayment(razorpayPaymentId: string) {
    if (!/^pay_[a-zA-Z0-9]+$/.test(razorpayPaymentId)) {
      throw new AppError(
        400,
        "INVALID_RAZORPAY_PAYMENT_ID",
        "Invalid Razorpay payment ID"
      );
    }

    try {
      const razorpay = getRazorpayClient();

      const payment = await razorpay.payments.fetch(
        razorpayPaymentId
      );

      return payment;
    } catch (error) {
      this.handleRazorpayError(error);
    }
  }

  // Compare signatures safely
  private compareSignatures(
    expectedSignature: string,
    receivedSignature: string
  ): boolean {
    if (
      typeof receivedSignature !== "string" ||
      !/^[a-fA-F0-9]{64}$/.test(receivedSignature)
    ) {
      return false;
    }

    const expected = Buffer.from(expectedSignature, "hex");
    const received = Buffer.from(receivedSignature, "hex");

    return timingSafeEqual(expected, received);
  }

  // Verify Razorpay checkout signature
  verifyPaymentSignature(
    data: VerifyPaymentSignatureDTO
  ): boolean {
    const {
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    } = data;

    const secret = env.RAZORPAY_KEY_SECRET;

    if (!secret) {
      throw new AppError(
        503,
        "PAYMENT_CONFIGURATION_ERROR",
        "Payment service is currently unavailable"
      );
    }

    if (
      !/^order_[a-zA-Z0-9]+$/.test(razorpayOrderId) ||
      !/^pay_[a-zA-Z0-9]+$/.test(razorpayPaymentId)
    ) {
      return false;
    }

    const message =
      `${razorpayOrderId}|${razorpayPaymentId}`;

    const expectedSignature = createHmac(
      "sha256",
      secret
    )
      .update(message)
      .digest("hex");

    return this.compareSignatures(
      expectedSignature,
      razorpaySignature
    );
  }

  // Verify Razorpay webhook signature
  verifyWebhookSignature(
    data: VerifyWebhookSignatureDTO
  ): boolean {
    const { rawBody, signature } = data;

    const webhookSecret = env.RAZORPAY_WEBHOOK_SECRET;

    if (!webhookSecret?.trim()) {
      throw new AppError(
        503,
        "WEBHOOK_CONFIGURATION_ERROR",
        "Webhook service is currently unavailable"
      );
    }

    if (!Buffer.isBuffer(rawBody)) {
      return false;
    }

    const expectedSignature = createHmac(
      "sha256",
      webhookSecret
    )
      .update(rawBody)
      .digest("hex");

    return this.compareSignatures(
      expectedSignature,
      signature
    );
  }
}

export default new RazorpayService();