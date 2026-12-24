import { useNavigate } from "react-router-dom";
import EventForm from "./EventForm";
import { eventApi } from "../services/event.api";
import type { CreateEventInput } from "../types/event.types";

export default function CreateEventPage() {
  const navigate = useNavigate();

  const handleCreate = async (input: CreateEventInput) => {
    await eventApi.createEvent(input);
    navigate("/my-events");
  };

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-3xl font-bold">Create Event</h1>
      <EventForm onSubmit={handleCreate} />
    </div>
  );
}