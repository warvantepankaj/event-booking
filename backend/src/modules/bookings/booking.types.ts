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

export { Currency as BookingCurrency }
  from "../../constants/currency.js";

export interface CreateBookingDTO {
  eventId: string;
  quantity: number;
}

export interface CancelBookingDTO {
  reason?: string;
}

export interface BookingFilters {
  status?: BookingStatus;
  bookingType?: BookingType;
}

export interface BookingPaginationOptions {
  page: number;
  limit: number;
}