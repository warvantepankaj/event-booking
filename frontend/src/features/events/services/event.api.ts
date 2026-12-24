import { api, fetchCsrfToken } from "../../../api/axios";
import { endpoints } from "../../../api/endpoints";

import type {
  ApiResponse,
  CreateEventInput,
  Event,
  EventFilters,
  Pagination,
  UpdateEventInput,
} from "../types/event.types";

export interface PaginatedEventsResponse {
  success: boolean;
  message: string;
  data: Event[];
  pagination: Pagination;
}

export const eventApi = {
  async getAllEvents(filters: EventFilters = {}) {
    const response = await api.get<PaginatedEventsResponse>(
      endpoints.events.all,
      { params: filters }
    );

    return response.data;
  },

  async getMyEvents(page = 1, limit = 10) {
    const response = await api.get<PaginatedEventsResponse>(
      endpoints.events.myEvents,
      { params: { page, limit } }
    );

    return response.data;
  },

  async getEventById(id: string) {
    // The supplied backend routes do not include a public GET /events/:id.
    // Fetch the event from the published events listing instead.
    const response = await api.get<PaginatedEventsResponse>(
      endpoints.events.all,
      { params: { page: 1, limit: 10 } }
    );

    const event = response.data.data.find((item) => item._id === id);

    if (!event) {
      throw new Error("Event not found");
    }

    return event;
  },

  async createEvent(input: CreateEventInput) {
    const csrfToken = await fetchCsrfToken();

    const response = await api.post<ApiResponse<Event>>(
      endpoints.events.create,
      input,
      { headers: { "X-CSRF-Token": csrfToken } }
    );

    return response.data;
  },

  async updateEvent(id: string, input: UpdateEventInput) {
    const csrfToken = await fetchCsrfToken();

    const response = await api.patch<ApiResponse<Event>>(
      endpoints.events.update(id),
      input,
      { headers: { "X-CSRF-Token": csrfToken } }
    );

    return response.data;
  },

  async deleteEvent(id: string) {
    const csrfToken = await fetchCsrfToken();

    const response = await api.delete<ApiResponse<null>>(
      endpoints.events.delete(id),
      { headers: { "X-CSRF-Token": csrfToken } }
    );

    return response.data;
  },
};