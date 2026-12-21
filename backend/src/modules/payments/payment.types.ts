export enum PaymentOrderStatus {
  PENDING = "PENDING",
  CREATED = "CREATED",
  ATTEMPTED = "ATTEMPTED",
  PAID = "PAID",
}

export enum PaymentProvider {
  RAZORPAY = "RAZORPAY",
}

export { Currency as PaymentCurrency }
  from "../../constants/currency.js";

export enum PaymentStatus {
  CREATED = "CREATED",
  AUTHORIZED = "AUTHORIZED",
  CAPTURED = "CAPTURED",
  FAILED = "FAILED",
  REFUNDED = "REFUNDED",
}

export enum WebhookProcessingStatus {
  RECEIVED = "RECEIVED",
  PROCESSING = "PROCESSING",
  PROCESSED = "PROCESSED",
  FAILED = "FAILED",
  IGNORED = "IGNORED",
}

export enum RazorpayWebhookEvent {
  PAYMENT_AUTHORIZED = "payment.authorized",
  PAYMENT_CAPTURED = "payment.captured",
  PAYMENT_FAILED = "payment.failed",
  ORDER_PAID = "order.paid",
  REFUND_PROCESSED = "refund.processed",
  REFUND_FAILED = "refund.failed",
}

export interface CreateRazorpayOrderDTO {
  amountInPaise: number;
  receipt: string;
}

export interface VerifyPaymentSignatureDTO {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

export interface VerifyWebhookSignatureDTO {
  rawBody: Buffer;
  signature: string;
}