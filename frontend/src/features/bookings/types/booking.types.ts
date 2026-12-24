// Booking statuses
export const BookingStatus = {
  PENDING_PAYMENT: "PENDING_PAYMENT",
  CONFIRMED: "CONFIRMED",
  CANCELLED: "CANCELLED",
  EXPIRED: "EXPIRED",
} as const;

export type BookingStatus =
  (typeof BookingStatus)[keyof typeof BookingStatus];

// Booking types
export const BookingType = {
  FREE: "FREE",
  PAID: "PAID",
} as const;

export type BookingType =
  (typeof BookingType)[keyof typeof BookingType];

// Create booking request
export interface CreateBookingInput {
  eventId: string;
  quantity: number;
}

// Cancel booking request
export interface CancelBookingInput {
  reason?: string;
}

// Event information populated by the backend
export interface PopulatedBookingEvent {
  _id: string;

  title: string;
  description?: string;
  category: string;

  coverImageUrl?: string;

  startAt: string;
  endAt: string;

  mode: "ONLINE" | "OFFLINE";
  venue?: string;

  status?: string;
}

// Booking returned by the backend
export interface Booking {
  _id: string;
  bookingId?: string;
  bookingReference: string;

  eventId: string | PopulatedBookingEvent;

  bookingType: BookingType;

  quantity: number;
  unitPriceInPaise: number;
  amountInPaise: number;
  currency: string;

  status: BookingStatus;

  confirmedAt?: string;
  expiresAt?: string;
  createdAt?: string;
}

// Response returned after creating a booking
export interface CreateBookingResponse {
  bookingId: string;
  bookingReference: string;

  eventId: string;
  bookingType: BookingType;

  quantity: number;
  unitPriceInPaise: number;
  amountInPaise: number;
  currency: string;

  status: BookingStatus;
  paymentRequired: boolean;

  expiresAt?: string;
  confirmedAt?: string;
}