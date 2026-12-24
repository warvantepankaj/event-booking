import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { eventApi } from "../services/event.api";
import type { Event } from "../types/event.types";

import { bookingApi } from "../../bookings/services/booking.api";
import { useAuth } from "../../auth/hooks/useAuth";

import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";

export default function EventDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [event, setEvent] = useState<Event | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!id) return;

    eventApi
      .getEventById(id)
      .then(setEvent)
      .catch(() => setMessage("Unable to load event details."))
      .finally(() => setLoading(false));
  }, [id]);

  const handleBooking = async () => {
    if (!event) return;

    try {
      setBookingLoading(true);
      setMessage("");

      const response = await bookingApi.createBooking({
        eventId: event._id,
        quantity,
      });

      if (response.data.paymentRequired) {
        setMessage(
          "Booking created. Payment is required to confirm your booking."
        );
      } else {
        setMessage("Your booking is confirmed!");
      }

      navigate("/my-bookings");
    } catch (error: any) {
      setMessage(
        error.response?.data?.message ?? "Unable to create booking."
      );
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) return <p>Loading event...</p>;
  if (!event) return <p>{message || "Event not found."}</p>;

  const availableSeats = Math.max(
    event.capacity - event.reservedSeats,
    0
  );

  const isFull = availableSeats === 0;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {event.coverImageUrl && (
        <img
          src={event.coverImageUrl}
          alt={event.title}
          className="h-72 w-full rounded-lg object-cover"
        />
      )}

      <div>
        <h1 className="text-3xl font-bold">{event.title}</h1>
        <p className="mt-2 text-muted-foreground">
          {event.category} · {event.mode}
        </p>
      </div>

      <p className="whitespace-pre-wrap">{event.description}</p>

      <div className="space-y-2 rounded-lg border p-4">
        <p>
          **Starts:** {new Date(event.startAt).toLocaleString()}
        </p>
        <p>
          **Ends:** {new Date(event.endAt).toLocaleString()}
        </p>
        <p>
          **Location:**{" "}
          {event.mode === "ONLINE" ? "Online" : event.venue}
        </p>
        <p>
          **Price:**{" "}
          {event.priceInPaise === 0
            ? "Free"
            : `₹${(event.priceInPaise / 100).toLocaleString("en-IN")}`}
        </p>
        <p>**Available seats:** {availableSeats}</p>
      </div>

      {user?.role === "CUSTOMER" && (
        <div className="space-y-3 rounded-lg border p-4">
          <label className="text-sm font-medium">Tickets</label>

          <Input
            type="number"
            min={1}
            max={Math.min(10, availableSeats)}
            value={quantity}
            onChange={(e) =>
              setQuantity(
                Math.max(
                  1,
                  Math.min(
                    Number(e.target.value) || 1,
                    Math.min(10, availableSeats || 1)
                  )
                )
              )
            }
          />

          <Button
            disabled={isFull || bookingLoading}
            onClick={handleBooking}
          >
            {bookingLoading ? "Processing..." : "Book tickets"}
          </Button>
        </div>
      )}

      {user?.role === "ORGANIZER" && (
        <p className="text-sm text-muted-foreground">
          Organizers cannot book events using an organizer account.
        </p>
      )}

      {message && (
        <p className="text-sm text-muted-foreground">{message}</p>
      )}
    </div>
  );
}