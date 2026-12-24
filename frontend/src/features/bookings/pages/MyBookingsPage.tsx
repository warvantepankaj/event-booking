import { useEffect, useState } from "react";

import { bookingApi } from "../services/booking.api";
import {
  BookingStatus,
  type Booking,
} from "../types/booking.types";

import { Button } from "../../../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBookings = async () => {
    try {
      setLoading(true);

      const response = await bookingApi.getMyBookings();
      setBookings(response.data);
    } catch (err: any) {
      setError(
        err.response?.data?.message ?? "Unable to load bookings."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancel = async (booking: Booking) => {
    if (
      !window.confirm(
        `Cancel booking ${booking.bookingReference}?`
      )
    ) {
      return;
    }

    try {
      await bookingApi.cancelBooking(booking._id, {
        reason: "Cancelled by customer",
      });

      await loadBookings();
    } catch (err: any) {
      setError(
        err.response?.data?.message ??
          "Unable to cancel booking. Paid confirmed bookings may require refund processing."
      );
    }
  };

  if (loading) return <p>Loading bookings...</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">My Bookings</h1>

      {error && <p className="text-sm text-destructive">{error}</p>}

      {bookings.length === 0 ? (
        <p className="text-muted-foreground">
          You have not booked any events yet.
        </p>
      ) : (
        <div className="grid gap-4">
          {bookings.map((booking) => {
            const event =
              typeof booking.eventId === "string"
                ? null
                : booking.eventId;

            const canCancel =
              booking.status === BookingStatus.CONFIRMED &&
              booking.bookingType === "FREE";

            return (
              <Card key={booking._id}>
                <CardHeader>
                  <CardTitle>
                    {event?.title ?? "Event"}
                  </CardTitle>

                  <p className="text-sm text-muted-foreground">
                    Booking reference: {booking.bookingReference}
                  </p>
                </CardHeader>

                <CardContent className="space-y-2">
                  <p>Status: {booking.status}</p>
                  <p>Booking type: {booking.bookingType}</p>
                  <p>Tickets: {booking.quantity}</p>

                  <p>
                    Amount: ₹
                    {(booking.amountInPaise / 100).toLocaleString(
                      "en-IN"
                    )}
                  </p>

                  {event && (
                    <p>
                      Event date:{" "}
                      {new Date(event.startAt).toLocaleString()}
                    </p>
                  )}

                  {canCancel && (
                    <Button
                      variant="destructive"
                      onClick={() => handleCancel(booking)}
                    >
                      Cancel booking
                    </Button>
                  )}

                  {booking.status === BookingStatus.PENDING_PAYMENT && (
                    <p className="text-sm text-muted-foreground">
                      Payment is pending. Complete payment to confirm
                      this booking.
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}