import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import {
  Card,
  CardContent,
} from "@/components/ui/card";

import { getErrorMessage } from "@/features/auth/services/auth.api";

import { bookingApi } from "../services/booking.api";

import type {
  Booking,
} from "../types/booking.types";

import type { Paginated } from "@/api/types";

export default function MyBookingsPage() {
  const { state } = useLocation();

  const [notice, setNotice] = useState<string>(
    state?.notice ?? ""
  );

  const [page, setPage] = useState(1);

  const [result, setResult] =
    useState<Paginated<Booking> | null>(null);

  const [error, setError] = useState("");

  const [busy, setBusy] = useState<string | null>(
    null
  );

  // Fetch customer bookings
  useEffect(() => {
    let active = true;

    bookingApi
      .getMyBookings(page, 10)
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
  }, [page]);

  // Change pagination
  function changePage(next: number) {
    setResult(null);
    setError("");
    setNotice("");
    setPage(next);
  }

  // Cancel eligible booking
  async function cancel(booking: Booking) {
    if (
      busy ||
      !window.confirm(
        `Cancel booking ${booking.bookingReference}?`
      )
    ) {
      return;
    }

    setBusy(booking._id);
    setError("");
    setNotice("");

    try {
      await bookingApi.cancelBooking(
        booking._id,
        {
          reason: "Cancelled by customer",
        }
      );

      // Update booking after successful API response
      setResult((prev) =>
        prev && ({
          ...prev,
          data: prev.data.map((item) =>
            item._id === booking._id
              ? {
                  ...item,
                  status: "CANCELLED" as const,
                }
              : item
          ),
        })
      );

      setNotice("Booking cancelled.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  const pages =
    result?.pagination.totalPages ?? 0;

  return (
    <div className="space-y-5">
      {/* Page heading */}
      <h1 className="text-3xl font-bold">
        My Bookings
      </h1>

      {/* Success message */}
      {notice && (
        <p role="status">
          {notice}
        </p>
      )}

      {/* Error message */}
      {error && (
        <p
          role="alert"
          className="text-destructive"
        >
          {error}
        </p>
      )}

      {/* Loading state */}
      {!result && !error && (
        <p role="status">
          Loading bookings…
        </p>
      )}

      {/* Empty state */}
      {result?.data.length === 0 && (
        <p>No bookings on this page.</p>
      )}

      {/* Booking list */}
      {result?.data.map((b) => {
        const event =
          typeof b.eventId === "string"
            ? null
            : b.eventId;

        return (
          <Card key={b._id}>
            <CardContent className="space-y-3 wrap-anywhere">
              <Badge>
                {b.status.replaceAll("_", " ")}
              </Badge>

              <h2 className="text-xl font-semibold">
                {event?.title ?? "Event"}
              </h2>

              {event && (
                <p>
                  {new Date(
                    event.startAt
                  ).toLocaleString()}
                </p>
              )}

              <p>
                Reference {b.bookingReference} ·{" "}
                {b.bookingType}
              </p>

              <p>
                {b.quantity} tickets · ₹
                {(b.amountInPaise / 100).toLocaleString(
                  "en-IN"
                )}
              </p>

              {/* Pending payment */}
              {b.status === "PENDING_PAYMENT" && (
                <p>
                  Payment required to confirm this
                  booking.
                </p>
              )}

              {/* Cancel free confirmed bookings */}
              {b.status === "CONFIRMED" &&
                b.bookingType === "FREE" && (
                  <Button
                    variant="destructive"
                    disabled={busy !== null}
                    onClick={() => cancel(b)}
                  >
                    {busy === b._id
                      ? "Cancelling…"
                      : "Cancel booking"}
                  </Button>
                )}
            </CardContent>
          </Card>
        );
      })}

      {/* Pagination */}
      {(pages > 1 || page > 1) && (
        <nav
          aria-label="Booking pages"
          className="flex flex-wrap items-center justify-center gap-3"
        >
          <Button
            disabled={!!busy || page <= 1}
            onClick={() => changePage(page - 1)}
          >
            Previous
          </Button>

          <span>Page {page}</span>

          <Button
            disabled={!!busy || page >= pages}
            onClick={() => changePage(page + 1)}
          >
            Next
          </Button>
        </nav>
      )}
    </div>
  );
}