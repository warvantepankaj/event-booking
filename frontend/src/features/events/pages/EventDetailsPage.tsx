import { useEffect, useState } from "react";

import {
  useNavigate,
  useParams,
} from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { useAuth } from "@/features/auth/hooks/useAuth";

import { getErrorMessage } from "@/features/auth/services/auth.api";

import { bookingApi } from "@/features/bookings/services/booking.api";

import { eventApi } from "../services/event.api";

import type { Event } from "../types/event.types";

export default function EventDetailsPage() {
  const { id } = useParams();

  return id ? (
    <Details key={id} id={id} />
  ) : (
    <p>Missing event ID.</p>
  );
}

function Details({ id }: { id: string }) {
  const { user } = useAuth();

  const navigate = useNavigate();

  const [event, setEvent] =
    useState<Event | null>(null);

  const [tickets, setTickets] = useState("1");

  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");

  // Fetch event details
  useEffect(() => {
    let active = true;

    eventApi
      .getEventById(id)
      .then((data) => {
        if (active) {
          setEvent(data);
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
  }, [id]);

  if (!event) {
    return (
      <p role={error ? "alert" : "status"}>
        {error || "Loading event…"}
      </p>
    );
  }

  // Calculate available seats
  const seats = Math.max(
    0,
    event.capacity - event.reservedSeats
  );

  // Backend allows a maximum of 10 tickets
  const limit = Math.min(10, seats);

  const quantity = Number(tickets);

  const valid =
    Number.isInteger(quantity) &&
    quantity >= 1 &&
    quantity <= limit;

  const price = event.priceInPaise / 100;

  const money = (value: number) =>
    value
      ? `₹${value.toLocaleString("en-IN")}`
      : "Free";

  // Create booking
  async function book() {
    if (!valid || busy) {
      return;
    }

    setBusy(true);
    setError("");

    try {
      const { data } =
        await bookingApi.createBooking({
          eventId: id,
          quantity,
        });

      const notice = data.paymentRequired
        ? "Booking created. Payment is still required."
        : "Your booking is confirmed!";

      navigate("/my-bookings", {
        state: { notice },
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      {/* Event information */}
      <article className="space-y-4 wrap-anywhere">
        {event.coverImageUrl && (
          <img
            src={event.coverImageUrl}
            alt=""
            className="h-60 w-full rounded-xl object-cover"
          />
        )}

        <h1 className="text-3xl font-bold">
          {event.title}
        </h1>

        <p>
          {event.category} · {event.mode}
        </p>

        <p>
          <strong>Starts</strong>{" "}
          {new Date(
            event.startAt
          ).toLocaleString()}
        </p>

        <p>
          <strong>Ends</strong>{" "}
          {new Date(
            event.endAt
          ).toLocaleString()}
        </p>

        <p>
          <strong>Location</strong>{" "}
          {event.mode === "ONLINE"
            ? "Online"
            : event.venue}
        </p>

        <p className="whitespace-pre-wrap">
          {event.description}
        </p>
      </article>

      {/* Booking section */}
      <aside className="space-y-4 rounded-xl border bg-card p-5">
        <h2 className="text-xl font-bold">
          {money(price)} per ticket
        </h2>

        <p>{seats} seats available</p>

        {user?.role !== "CUSTOMER" ? (
          <p>
            Use a customer account to book.
          </p>
        ) : !seats ? (
          <p>Sold out</p>
        ) : (
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              void book();
            }}
          >
            <Label htmlFor="tickets">
              Tickets (1–{limit})
            </Label>

            <Input
              id="tickets"
              type="number"
              min={1}
              max={limit}
              required
              value={tickets}
              onChange={(e) =>
                setTickets(e.target.value)
              }
            />

            {/* Total ticket price */}
            <p>
              Total{" "}
              {valid
                ? money(price * quantity)
                : "—"}
            </p>

            {error && (
              <p
                role="alert"
                className="text-destructive"
              >
                {error}
              </p>
            )}

            <Button
              className="w-full"
              type="submit"
              disabled={!valid || busy}
            >
              {busy
                ? "Processing…"
                : "Book tickets"}
            </Button>
          </form>
        )}
      </aside>
    </div>
  );
}