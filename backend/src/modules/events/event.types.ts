
import { Document, Types } from "mongoose";

//EVENT ENUMS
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

//EVENT INTERFACE
export interface IEvent extends Document {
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

  status: EventStatus;
  createdBy: Types.ObjectId;

  createdAt: Date;
  updatedAt: Date;
}


//EVENT FILTERS AND PAGINATION OPTIONS
export interface EventFilters {
  category?: EventCategory;
  mode?: EventMode;
  startDate?: Date;
  endDate?: Date;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
}

export interface PaginationOptions {
  page: number;
  limit: number;
}