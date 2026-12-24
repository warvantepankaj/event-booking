import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import {
  Card,
  CardContent,
} from "@/components/ui/card";

import {
  getErrorMessage,
} from "@/features/auth/services/auth.api";

import { eventApi } from "../services/event.api";

import type { Event } from "../types/event.types";

export default function MyEventsPage() {
  const [events, setEvents] = useState<Event[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [deleting, setDeleting] = useState<
    string | null
  >(null);

  // Fetch organizer's events
  useEffect(() => {
    let active = true;

    eventApi
      .getMyEvents()
      .then((result) => {
        if (active) {
          setEvents(result.data);
        }
      })
      .catch((err) => {
        if (active) {
          setError(getErrorMessage(err));
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  // Delete event
  async function handleDelete(event: Event) {
    if (
      deleting ||
      !window.confirm(`Delete “${event.title}”?`)
    ) {
      return;
    }

    setDeleting(event._id);
    setError("");

    try {
      await eventApi.deleteEvent(event._id);

      setEvents((prev) =>
        prev.filter((item) => item._id !== event._id)
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">
          My Events
        </h1>

        <Button
          nativeButton={false}
          render={<Link to="/events/create" />}
        >
          Create event
        </Button>
      </div>

      {/* Loading state */}
      {loading && (
        <p role="status">
          Loading your events…
        </p>
      )}

      {/* Error state */}
      {error && (
        <p
          role="alert"
          className="text-destructive"
        >
          {error}
        </p>
      )}

      {/* Empty state */}
      {!loading && !error && !events.length && (
        <p>You have no events yet.</p>
      )}

      {/* Events list */}
      {events.map((event) => (
        <Card key={event._id}>
          <CardContent className="flex flex-wrap items-center justify-between gap-4">
            {/* Event information */}
            <div className="min-w-0 space-y-2">
              <Badge>{event.status}</Badge>

              <h2 className="text-lg font-semibold wrap-anywhere">
                {event.title}
              </h2>

              <p className="text-sm text-muted-foreground">
                {event.category} ·{" "}
                {new Date(
                  event.startAt
                ).toLocaleString()}
              </p>

              <p>
                {event.reservedSeats} of{" "}
                {event.capacity} seats reserved
              </p>
            </div>

            {/* Event actions */}
            <div className="flex gap-2">
              <Button
                variant="outline"
                nativeButton={false}
                render={
                  <Link
                    to={`/events/${event._id}/edit`}
                  />
                }
              >
                Edit
              </Button>

              <Button
                variant="destructive"
                disabled={deleting !== null}
                onClick={() => handleDelete(event)}
              >
                {deleting === event._id
                  ? "Deleting…"
                  : "Delete"}
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}