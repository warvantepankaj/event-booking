import { api, fetchCsrfToken } from "../../../api/axios";
import { endpoints } from "../../../api/endpoints";

import type {
  Booking,
  CancelBookingInput,
  CreateBookingInput,
  CreateBookingResponse,
} from "../types/booking.types";

import type { Pagination } from "@/features/events/types/event.types";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

interface PaginatedBookingsResponse {
  success: boolean;
  message: string;
  data: Booking[];
  pagination: Pagination;
}

export const bookingApi = {
  async createBooking(input: CreateBookingInput) {
    const csrfToken = await fetchCsrfToken();

    const response = await api.post<ApiResponse<CreateBookingResponse>>(
      endpoints.bookings.create,
      input,
      { headers: { "X-CSRF-Token": csrfToken } }
    );

    return response.data;
  },

  async getMyBookings(
    page = 1,
    limit = 10,
    status?: string,
    bookingType?: string
  ) {
    const response = await api.get<PaginatedBookingsResponse>(
      endpoints.bookings.myBookings,
      {
        params: { page, limit, status, bookingType },
      }
    );

    return response.data;
  },

  async getBookingById(id: string) {
    const response = await api.get<ApiResponse<Booking>>(
      endpoints.bookings.byId(id)
    );

    return response.data;
  },

  async cancelBooking(id: string, input: CancelBookingInput = {}) {
    const csrfToken = await fetchCsrfToken();

    const response = await api.patch<ApiResponse<unknown>>(
      endpoints.bookings.cancel(id),
      input,
      { headers: { "X-CSRF-Token": csrfToken } }
    );

    return response.data;
  },
};