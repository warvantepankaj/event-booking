export enum PaymentOrderStatus {
  PENDING = "PENDING",
  CREATED = "CREATED",
  ATTEMPTED = "ATTEMPTED",
  PAID = "PAID",
}

export enum PaymentProvider {
  RAZORPAY = "RAZORPAY",
}

export enum PaymentCurrency {
  INR = "INR",
}

export enum PaymentStatus {
  CREATED = "CREATED",
  AUTHORIZED = "AUTHORIZED",
  CAPTURED = "CAPTURED",
  FAILED = "FAILED",
  REFUNDED = "REFUNDED",
}