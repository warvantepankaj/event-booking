import { useEffect, useState } from "react";

import EventCard from "../../../components/events/EventCard";
import EventFilters from "../../../components/events/EventFilters";

import { eventApi } from "../services/event.api";
import type {
  Event,
  EventFilters as EventFiltersType,
} from "../types/event.types";

import { Button } from "../../../components/ui/button";

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [filters, setFilters] = useState<EventFiltersType>({
    page: 1,
    limit: 10,
  });

  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadEvents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await eventApi.getAllEvents(filters);

      setEvents(response.data);
      setTotalPages(response.pagination?.totalPages ?? 1);
    } catch (err) {
      console.error(err);
      setError("Unable to load events.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, [filters]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Discover Events</h1>
        <p className="mt-2 text-muted-foreground">
          Find workshops, technical events, seminars and more.
        </p>
      </div>

      <EventFilters filters={filters} onChange={setFilters} />

      {loading ? (
        <p>Loading events...</p>
      ) : error ? (
        <p className="text-destructive">{error}</p>
      ) : events.length === 0 ? (
        <p className="py-10 text-center text-muted-foreground">
          No events found.
        </p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event._id} event={event} />
          ))}
        </div>
      )}

      <div className="flex items-center justify-center gap-4">
        <Button
          variant="outline"
          disabled={(filters.page ?? 1) <= 1}
          onClick={() =>
            setFilters((prev) => ({
              ...prev,
              page: (prev.page ?? 1) - 1,
            }))
          }
        >
          Previous
        </Button>

        <span>
          Page {filters.page ?? 1} of {totalPages}
        </span>

        <Button
          variant="outline"
          disabled={(filters.page ?? 1) >= totalPages}
          onClick={() =>
            setFilters((prev) => ({
              ...prev,
              page: (prev.page ?? 1) + 1,
            }))
          }
        >
          Next
        </Button>
      </div>
    </div>
  );
}