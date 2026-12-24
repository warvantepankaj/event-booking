// Event categories
export const EventCategory = {
  TECHNICAL: "TECHNICAL",
  CULTURAL: "CULTURAL",
  SPORTS: "SPORTS",
  WORKSHOP: "WORKSHOP",
  SEMINAR: "SEMINAR",
  HACKATHON: "HACKATHON",
  OTHER: "OTHER",
} as const;

export type EventCategory =
  (typeof EventCategory)[keyof typeof EventCategory];

// Event modes
export const EventMode = {
  ONLINE: "ONLINE",
  OFFLINE: "OFFLINE",
} as const;

export type EventMode =
  (typeof EventMode)[keyof typeof EventMode];

// Event statuses
export const EventStatus = {
  DRAFT: "DRAFT",
  PUBLISHED: "PUBLISHED",
  ARCHIVED: "ARCHIVED",
} as const;

export type EventStatus =
  (typeof EventStatus)[keyof typeof EventStatus];

// Event returned by the backend
export interface Event {
  _id: string;
  title: string;
  description: string;
  category: EventCategory;

  coverImageUrl?: string;

  startAt: string;
  endAt: string;

  mode: EventMode;
  venue?: string;
  meetingUrl?: string;

  priceInPaise: number;
  currency: string;

  capacity: number;
  reservedSeats: number;

  status: EventStatus;
  createdBy: string;

  createdAt: string;
  updatedAt: string;
}

// Create event request
export interface CreateEventInput {
  title: string;
  description: string;
  category: EventCategory;

  coverImageUrl?: string;

  startAt: string;
  endAt: string;

  mode: EventMode;
  venue?: string;
  meetingUrl?: string;

  priceInPaise: number;
  capacity: number;

  status?: EventStatus;
}

// Update event request
export type UpdateEventInput = Partial<CreateEventInput>;

// Event search, filters and pagination
export interface EventFilters {
  page?: number;
  limit?: number;

  category?: EventCategory;
  mode?: EventMode;

  startDate?: string;
  endDate?: string;

  minPrice?: number;
  maxPrice?: number;

  search?: string;
}

// Preserve existing imports until API services are updated
export type {
  ApiResponse,
  Pagination,
} from "@/api/types";