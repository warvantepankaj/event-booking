import type { RequestHandler } from "express";

import { AppError } from "../../../errors/AppError.js";

import PaymentService from "../services/payment.service.js";

import PaymentVerificationService from
  "../services/paymentVerification.service.js";

import type {
  CreatePaymentOrderRequest,
  VerifyPaymentRequest,
} from "../payment.validation.js";

// Create or reuse a payment order
export const createPaymentOrderController: RequestHandler =
  async (req, res): Promise<void> => {
    if (!req.user) {
      throw new AppError(
        401,
        "UNAUTHENTICATED",
        "Authentication required",
      );
    }

    const validatedData: CreatePaymentOrderRequest =
      res.locals.validated;

    const result =
      await PaymentService.createPaymentOrder(
        validatedData.body.bookingId,
        req.user.id,
      );

    res.set("Cache-Control", "no-store");

    res.status(result.created ? 201 : 200).json({
      success: true,

      message: result.created
        ? "Payment order created successfully"
        : "Existing payment order retrieved successfully",

      data: result.order,
    });
  };

// Verify payment and confirm booking
export const verifyPaymentController: RequestHandler =
  async (req, res): Promise<void> => {
    if (!req.user) {
      throw new AppError(
        401,
        "UNAUTHENTICATED",
        "Authentication required",
      );
    }

    const validatedData: VerifyPaymentRequest =
      res.locals.validated;

    const result =
      await PaymentVerificationService.verifyPayment(
        req.user.id,
        validatedData.body,
      );

    res.set("Cache-Control", "no-store");

    if (result.requiresReconciliation) {
      res.status(202).json({
        success: true,
        message:
          "Payment received. Booking requires further review.",
        data: result,
      });

      return;
    }

    res.status(200).json({
      success: true,

      message: result.alreadyVerified
        ? "Payment was already verified"
        : "Payment verified and booking confirmed successfully",

      data: result,
    });
  };