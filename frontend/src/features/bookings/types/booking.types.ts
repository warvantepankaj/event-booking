export enum BookingStatus {
  PENDING_PAYMENT = "PENDING_PAYMENT",
  CONFIRMED = "CONFIRMED",
  CANCELLED = "CANCELLED",
  EXPIRED = "EXPIRED",
}

export enum BookingType {
  FREE = "FREE",
  PAID = "PAID",
}

export interface CreateBookingInput {
  eventId: string;
  quantity: number;
}

export interface CancelBookingInput {
  reason?: string;
}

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