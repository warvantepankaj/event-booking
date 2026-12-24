import { Link } from "react-router-dom";

import {
  ArrowUpRight,
  CalendarDays,
  MapPin,
  Users,
  Video,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import {
  Card,
  CardContent,
} from "@/components/ui/card";

import type {
  Event,
} from "@/features/events/types/event.types";

import EventCover from "./EventCover";

// Date formatter
const dateFormat = new Intl.DateTimeFormat(
  "en-IN",
  {
    dateStyle: "medium",
    timeStyle: "short",
  }
);

// Indian currency formatter
const currency = new Intl.NumberFormat(
  "en-IN",
  {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }
);

export default function EventCard({
  event,
}: {
  event: Event;
}) {
  // Calculate available seats
  const seats = Math.max(
    0,
    event.capacity - event.reservedSeats
  );

  const online = event.mode === "ONLINE";

  const LocationIcon = online ? Video : MapPin;

  const start = new Date(event.startAt);

  const free = event.priceInPaise === 0;

  return (
    <Card className="min-w-0 pt-0 transition-shadow hover:shadow-md">
      {/* Event cover */}
      <div className="relative h-44 bg-muted">
        <EventCover
          category={event.category}
          coverImageUrl={event.coverImageUrl}
        />

        {/* Event mode badge */}
        <Badge
          className="
            absolute
            top-3
            left-3
            bg-card
            px-3
            py-3
            text-card-foreground
            shadow-sm
          "
        >
          {online ? "Online" : "In person"}
        </Badge>
      </div>

      <CardContent className="flex flex-1 flex-col gap-3">
        {/* Event category */}
        <p
          className="
            text-xs
            font-semibold
            tracking-wider
            text-primary
          "
        >
          {event.category}
        </p>

        {/* Event title */}
        <h2
          className="
            line-clamp-2
            text-xl
            leading-tight
            font-bold
            wrap-anywhere
          "
        >
          {event.title}
        </h2>

        {/* Event description */}
        <p
          className="
            line-clamp-2
            text-muted-foreground
            wrap-anywhere
          "
        >
          {event.description}
        </p>

        {/* Event metadata */}
        <div className="mt-auto space-y-2 pt-2 text-muted-foreground">
          {/* Date and time */}
          <p className="flex items-center gap-2">
            <CalendarDays
              size={16}
              className="shrink-0"
            />

            {Number.isNaN(start.getTime()) ? (
              "Date unavailable"
            ) : (
              <time dateTime={event.startAt}>
                {dateFormat.format(start)}
              </time>
            )}
          </p>

          {/* Event location */}
          <p className="flex items-center gap-2 wrap-anywhere">
            <LocationIcon
              size={16}
              className="shrink-0"
            />

            {online
              ? "Online event"
              : event.venue ||
                "Venue to be announced"}
          </p>

          {/* Seat availability */}
          <p
            className={`flex items-center gap-2 ${
              seats === 0
                ? "font-semibold text-destructive"
                : ""
            }`}
          >
            <Users size={16} />

            {seats === 0
              ? "Sold out"
              : seats === 1
                ? "1 seat available"
                : `${seats} seats available`}
          </p>
        </div>

        {/* Pricing and action */}
        <div
          className="
            flex
            flex-wrap
            items-center
            justify-between
            gap-3
            border-t
            pt-4
          "
        >
          <strong className="text-lg">
            {free
              ? "Free"
              : currency.format(
                  event.priceInPaise / 100
                )}
          </strong>

          <Button
            nativeButton={false}
            aria-label={`View details for ${event.title}`}
            render={
              <Link
                to={`/events/${event._id}`}
              />
            }
          >
            View details

            <ArrowUpRight />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}