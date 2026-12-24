import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import EventForm from "./EventForm";
import { eventApi } from "../services/event.api";

import type {
  CreateEventInput,
  Event,
} from "../types/event.types";

export default function EditEventPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    eventApi
      .getMyEvents(1, 10)
      .then((response) => {
        const found = response.data.find((item) => item._id === id);
        setEvent(found ?? null);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleUpdate = async (input: CreateEventInput) => {
    if (!id) return;

    await eventApi.updateEvent(id, input);
    navigate("/my-events");
  };

  if (loading) return <p>Loading event...</p>;
  if (!event) return <p>Event not found in your events.</p>;

  const initialData: CreateEventInput = {
    title: event.title,
    description: event.description,
    category: event.category,
    coverImageUrl: event.coverImageUrl,
    startAt: event.startAt,
    endAt: event.endAt,
    mode: event.mode,
    venue: event.venue,
    meetingUrl: event.meetingUrl,
    priceInPaise: event.priceInPaise,
    capacity: event.capacity,
    status: event.status,
  };

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-3xl font-bold">Edit Event</h1>
      <EventForm initialData={initialData} onSubmit={handleUpdate} />
    </div>
  );
}