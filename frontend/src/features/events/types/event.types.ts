export enum EventCategory {
  TECHNICAL = "TECHNICAL",
  CULTURAL = "CULTURAL",
  SPORTS = "SPORTS",
  WORKSHOP = "WORKSHOP",
  SEMINAR = "SEMINAR",
  HACKATHON = "HACKATHON",
  OTHER = "OTHER",
}

export enum EventMode {
  ONLINE = "ONLINE",
  OFFLINE = "OFFLINE",
}

export enum EventStatus {
  DRAFT = "DRAFT",
  PUBLISHED = "PUBLISHED",
  ARCHIVED = "ARCHIVED",
}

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

export type UpdateEventInput = Partial<CreateEventInput>;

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

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  pagination?: Pagination;
}