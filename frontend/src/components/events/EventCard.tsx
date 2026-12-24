import { Link } from "react-router-dom";
import { CalendarDays, MapPin, Users } from "lucide-react";

import type { Event } from "../../features/events/types/event.types";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";

import { Badge } from "../ui/badge";
import { Button } from "../ui/button";

interface EventCardProps {
  event: Event;
}

export default function EventCard({ event }: EventCardProps) {
  const price =
    event.priceInPaise === 0
      ? "Free"
      : `₹${(event.priceInPaise / 100).toLocaleString("en-IN")}`;

  const availableSeats = Math.max(
    event.capacity - event.reservedSeats,
    0
  );

  return (
    <Card className="overflow-hidden">
      {event.coverImageUrl ? (
        <img
          src={event.coverImageUrl}
          alt={event.title}
          className="h-48 w-full object-cover"
        />
      ) : (
        <div className="flex h-48 items-center justify-center bg-muted text-muted-foreground">
          No event image
        </div>
      )}

      <CardHeader>
        <div className="mb-2 flex flex-wrap gap-2">
          <Badge>{event.category}</Badge>
          <Badge variant="outline">{event.mode}</Badge>
        </div>

        <CardTitle className="line-clamp-1">
          {event.title}
        </CardTitle>

        <CardDescription className="line-clamp-2">
          {event.description}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <CalendarDays size={16} />
          {new Date(event.startAt).toLocaleString()}
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin size={16} />
          {event.mode === "ONLINE" ? "Online event" : event.venue}
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Users size={16} />
          {availableSeats} seats available
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="font-semibold">{price}</span>

          <Button asChild>
            <Link to={`/events/${event._id}`}>
              View details
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}