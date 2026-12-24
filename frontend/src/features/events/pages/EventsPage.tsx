import { useEffect, useState } from "react";

import EventCard from "@/components/events/EventCard";
import EventFilters from "@/components/events/EventFilters";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import { getErrorMessage } from "@/features/auth/services/auth.api";

import {
  eventApi,
  type PaginatedEventsResponse,
} from "../services/event.api";

import type {
  EventFilters as Filters,
} from "../types/event.types";

export default function EventsPage() {
  const [filters, setFilters] = useState<Filters>({
    page: 1,
    limit: 10,
  });

  const [result, setResult] =
    useState<PaginatedEventsResponse | null>(null);

  const [error, setError] = useState("");

  // Update filters and reset previous results
  function changeFilters(next: Filters) {
    setResult(null);
    setError("");
    setFilters(next);
  }

  // Fetch published events
  useEffect(() => {
    let active = true;

    eventApi
      .getAllEvents(filters)
      .then((data) => {
        if (active) {
          setResult(data);
        }
      })
      .catch((err) => {
        if (active) {
          setError(getErrorMessage(err));
        }
      });

    return () => {
      active = false;
    };
  }, [filters]);

  const page = filters.page ?? 1;

  const pages =
    result?.pagination.totalPages ?? 0;

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <h1 className="text-3xl font-bold">
        Discover Events
      </h1>

      {/* Search and filters */}
      <EventFilters
        filters={filters}
        onChange={changeFilters}
      />

      {/* Error state */}
      {error ? (
        <div
          role="alert"
          className="space-y-3"
        >
          <p>{error}</p>

          <Button
            onClick={() =>
              changeFilters({ ...filters })
            }
          >
            Retry
          </Button>
        </div>
      ) : !result ? (
        /* Loading state */
        <div
          role="status"
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          <span className="sr-only">
            Loading events…
          </span>

          {[1, 2, 3].map((i) => (
            <Skeleton
              key={i}
              className="h-72 rounded-xl"
            />
          ))}
        </div>
      ) : result.data.length ? (
        /* Events grid */
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {result.data.map((event) => (
            <EventCard
              key={event._id}
              event={event}
            />
          ))}
        </div>
      ) : (
        /* Empty state */
        <p className="py-10 text-center">
          No events found. Try clearing the filters.
        </p>
      )}

      {/* Pagination */}
      {result && (pages > 1 || page > 1) && (
        <nav
          aria-label="Event pages"
          className="flex flex-wrap items-center justify-center gap-3"
        >
          <Button
            variant="outline"
            disabled={page <= 1}
            onClick={() =>
              changeFilters({
                ...filters,
                page: page - 1,
              })
            }
          >
            Previous
          </Button>

          <span>
            {page > pages
              ? "End of results"
              : `Page ${page} of ${pages}`}
          </span>

          <Button
            variant="outline"
            disabled={page >= pages}
            onClick={() =>
              changeFilters({
                ...filters,
                page: page + 1,
              })
            }
          >
            Next
          </Button>
        </nav>
      )}
    </div>
  );
}