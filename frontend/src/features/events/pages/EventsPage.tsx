import {
  useEffect,
  useState,
} from "react";

import EmptyState from "@/components/common/EmptyState";
import Pagination from "@/components/common/Pagination";

import EventCard from "@/components/events/EventCard";
import EventCardSkeleton from "@/components/events/EventCardSkeleton";
import EventFilters from "@/components/events/EventFilters";

import { Button } from "@/components/ui/button";

import { getErrorMessage } from "@/features/auth/services/auth.api";

import {
  eventApi,
  type PaginatedEventsResponse,
} from "../services/event.api";

import type {
  EventFilters as Filters,
} from "../types/event.types";

// Default filters
const initial: Filters = {
  page: 1,
  limit: 10,
};

// Shared grid layout
const grid =
  "grid gap-6 sm:grid-cols-2 lg:grid-cols-3";

export default function EventsPage() {
  const [filters, setFilters] =
    useState(initial);

  const [result, setResult] =
    useState<PaginatedEventsResponse | null>(
      null
    );

  const [error, setError] = useState("");

  const [delay, setDelay] = useState(0);

  // Update search, filters and pagination
  function change(next: Filters) {
    setDelay(
      next.search &&
        next.search !== filters.search
        ? 350
        : 0
    );

    setResult(null);
    setError("");
    setFilters(next);
  }

  // Reset all filters
  function reset() {
    change({ ...initial });
  }

  // Fetch published events
  useEffect(() => {
    let active = true;

    const timer = setTimeout(async () => {
      try {
        const data =
          await eventApi.getAllEvents({
            ...filters,
            search:
              filters.search?.trim() ||
              undefined,
          });

        if (active) {
          setResult(data);
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err));
        }
      }
    }, delay);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [filters, delay]);

  // Determine whether filters are active
  const filtered = Boolean(
    filters.search?.trim() ||
    filters.category ||
    filters.mode
  );

  const page = filters.page ?? 1;

  const total =
    result?.pagination.total ?? 0;

  return (
    <div className="space-y-6">
      {/* Page header */}
      <header className="space-y-2">
        <h1
          className="
            text-3xl
            font-bold
            tracking-tight
            sm:text-4xl
          "
        >
          Discover Events
        </h1>

        <p className="text-muted-foreground">
          Find workshops, competitions and live events.
        </p>
      </header>

      {/* Search and filters */}
      <EventFilters
        filters={filters}
        onChange={change}
        onReset={reset}
      />

      {/* API error state */}
      {error ? (
        <div
          role="alert"
          className="
            space-y-3
            rounded-xl
            border
            bg-card
            p-5
          "
        >
          <p className="text-destructive">
            {error}
          </p>

          <Button
            variant="outline"
            onClick={() =>
              change({ ...filters })
            }
          >
            Retry
          </Button>
        </div>
      ) : !result ? (
        /* Loading state */
        <div
          role="status"
          className={grid}
        >
          <span className="sr-only">
            Loading events…
          </span>

          {[1, 2, 3].map((i) => (
            <EventCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <>
          {/* Results count */}
          <p
            role="status"
            className="text-sm text-muted-foreground"
          >
            {total}{" "}
            {total === 1 ? "event" : "events"}{" "}
            found
          </p>

          {/* Events list */}
          {result.data.length > 0 ? (
            <div className={grid}>
              {result.data.map((event) => (
                <EventCard
                  key={event._id}
                  event={event}
                />
              ))}
            </div>
          ) : page > 1 ? (
            <EmptyState
              title="No more events"
              description="Return to an earlier page."
            />
          ) : filtered ? (
            <EmptyState
              title="No matching events"
              description="Try a different title, category or mode."
            >
              <Button onClick={reset}>
                Show all events
              </Button>
            </EmptyState>
          ) : (
            <EmptyState
              title="No events yet"
              description="Published events will appear here."
            />
          )}

          {/* Pagination */}
          <Pagination
            label="Event pages"
            page={page}
            totalPages={
              result.pagination.totalPages
            }
            onChange={(next) =>
              change({
                ...filters,
                page: next,
              })
            }
          />
        </>
      )}
    </div>
  );
}