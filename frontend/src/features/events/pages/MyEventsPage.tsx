import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { eventApi } from "../services/event.api";
import type { Event } from "../types/event.types";

import { Button } from "../../../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";

export default function MyEventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadEvents = async () => {
    try {
      setLoading(true);
      const response = await eventApi.getMyEvents();
      setEvents(response.data);
    } catch {
      setError("Unable to load your events.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this event?")) {
      return;
    }

    try {
      await eventApi.deleteEvent(id);
      setEvents((prev) => prev.filter((event) => event._id !== id));
    } catch (err: any) {
      setError(
        err.response?.data?.message ?? "Unable to delete event."
      );
    }
  };

  if (loading) return <p>Loading your events...</p>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">My Events</h1>

        <Button asChild>
          <Link to="/events/create">Create event</Link>
        </Button>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      {events.length === 0 ? (
        <p className="text-muted-foreground">
          You have not created any events yet.
        </p>
      ) : (
        <div className="grid gap-4">
          {events.map((event) => (
            <Card key={event._id}>
              <CardHeader>
                <CardTitle>{event.title}</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {event.category} · {event.status}
                </p>
              </CardHeader>

              <CardContent className="flex flex-wrap gap-2">
                <Button variant="outline" asChild>
                  <Link to={`/events/${event._id}/edit`}>
                    Edit
                  </Link>
                </Button>

                <Button
                  variant="destructive"
                  onClick={() => handleDelete(event._id)}
                >
                  Delete
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}