import type { Types } from "mongoose";

// Event enums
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

// Event interface
export interface IEvent {
  title: string;
  description: string;
  category: EventCategory;
  coverImageUrl?: string;

  startAt: Date;
  endAt: Date;

  mode: EventMode;
  venue?: string;
  meetingUrl?: string;

  priceInPaise: number;
  currency: string;

  capacity: number;
  reservedSeats: number;

  status: EventStatus;
  createdBy: Types.ObjectId;

  createdAt: Date;
  updatedAt: Date;
}

// Create event DTO
export interface CreateEventDTO {
  title: string;
  description: string;
  category: EventCategory;
  coverImageUrl?: string;

  startAt: Date;
  endAt: Date;

  mode: EventMode;
  venue?: string;
  meetingUrl?: string;

  priceInPaise: number;

  capacity: number;

  status?: EventStatus;
}

// Update event DTO
export type UpdateEventDTO = Partial<CreateEventDTO>;

// Event filters
export interface EventFilters {
  category?: EventCategory;
  mode?: EventMode;

  startDate?: Date;
  endDate?: Date;

  minPrice?: number;
  maxPrice?: number;

  search?: string;
}

// Pagination
export interface PaginationOptions {
  page: number;
  limit: number;
}
