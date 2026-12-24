import { Link } from "react-router-dom";

import {
  CalendarDays,
  MapPin,
  Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import {
  Card,
  CardContent,
} from "@/components/ui/card";

import type { Event } from "@/features/events/types/event.types";

export default function EventCard({
  event,
}: {
  event: Event;
}) {
  const seats = Math.max(
    0,
    event.capacity - event.reservedSeats
  );

  const price =
    event.priceInPaise === 0
      ? "Free"
      : `₹${(event.priceInPaise / 100).toLocaleString("en-IN")}`;

  return (
    <Card className="min-w-0 pt-0 transition-shadow hover:shadow-md">
      {/* Event cover image */}
      {event.coverImageUrl ? (
        <img
          src={event.coverImageUrl}
          alt=""
          loading="lazy"
          className="h-44 w-full object-cover"
        />
      ) : (
        <div className="grid h-44 place-items-center bg-linear-to-br from-violet-700 to-indigo-500 text-white">
          <CalendarDays size={48} aria-hidden />
        </div>
      )}

      <CardContent className="flex flex-1 flex-col gap-3">
        {/* Category and mode */}
        <div className="flex flex-wrap gap-2">
          <Badge>{event.category}</Badge>

          <Badge variant="outline">
            {event.mode}
          </Badge>
        </div>

        {/* Event information */}
        <h2 className="line-clamp-2 text-lg font-semibold wrap-anywhere">
          {event.title}
        </h2>

        <p className="line-clamp-2 text-muted-foreground">
          {event.description}
        </p>

        {/* Event details */}
        <div className="mt-auto space-y-2 text-sm text-muted-foreground">
          <p className="flex items-center gap-2">
            <CalendarDays size={16} />

            {new Date(event.startAt).toLocaleString()}
          </p>

          <p className="flex items-center gap-2 wrap-anywhere">
            <MapPin size={16} />

            {event.mode === "ONLINE"
              ? "Online event"
              : event.venue}
          </p>

          <p className="flex items-center gap-2">
            <Users size={16} />

            {seats
              ? `${seats} seats available`
              : "Sold out"}
          </p>
        </div>

        {/* Price and action */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
          <strong>{price}</strong>

          <Button
            nativeButton={false}
            render={
              <Link to={`/events/${event._id}`} />
            }
          >
            View details
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}