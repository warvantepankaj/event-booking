import { useState } from "react";

import {
  EventCategory,
  EventMode,
  EventStatus,
  type CreateEventInput,
} from "../types/event.types";

import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import { Textarea } from "../../../components/ui/textarea";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";

interface Props {
  initialData?: CreateEventInput;
  onSubmit: (data: CreateEventInput) => Promise<void>;
}

const toDateInput = (value?: string) => {
  if (!value) return "";
  const date = new Date(value);
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 16);
};

export default function EventForm({
  initialData,
  onSubmit,
}: Props) {
  const [form, setForm] = useState<CreateEventInput>({
    title: initialData?.title ?? "",
    description: initialData?.description ?? "",
    category: initialData?.category ?? EventCategory.TECHNICAL,
    coverImageUrl: initialData?.coverImageUrl ?? "",
    startAt: toDateInput(initialData?.startAt),
    endAt: toDateInput(initialData?.endAt),
    mode: initialData?.mode ?? EventMode.OFFLINE,
    venue: initialData?.venue ?? "",
    meetingUrl: initialData?.meetingUrl ?? "",
    priceInPaise: initialData?.priceInPaise ?? 0,
    capacity: initialData?.capacity ?? 1,
    status: initialData?.status ?? EventStatus.PUBLISHED,
  });

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const update = <K extends keyof CreateEventInput>(
    key: K,
    value: CreateEventInput[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const start = new Date(form.startAt);
    const end = new Date(form.endAt);

    if (!form.title.trim() || form.title.trim().length < 3) {
      setError("Title must contain at least 3 characters.");
      return;
    }

    if (!form.description.trim() || form.description.trim().length < 10) {
      setError("Description must contain at least 10 characters.");
      return;
    }

    if (!form.startAt || !form.endAt || end <= start) {
      setError("End date must be after start date.");
      return;
    }

    if (form.mode === EventMode.OFFLINE && !form.venue?.trim()) {
      setError("Venue is required for offline events.");
      return;
    }

    if (form.mode === EventMode.ONLINE && !form.meetingUrl?.trim()) {
      setError("Meeting URL is required for online events.");
      return;
    }

    try {
      setSaving(true);

      await onSubmit({
        ...form,
        startAt: start.toISOString(),
        endAt: end.toISOString(),
        coverImageUrl: form.coverImageUrl?.trim() || undefined,
        venue: form.venue?.trim() || undefined,
        meetingUrl: form.meetingUrl?.trim() || undefined,
      });
    } catch (err: any) {
      setError(
        err.response?.data?.message ?? "Unable to save event."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label>Event title</Label>
        <Input
          value={form.title}
          onChange={(e) => update("title", e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label>Description</Label>
        <Textarea
          rows={5}
          value={form.description}
          onChange={(e) => update("description", e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label>Category</Label>
        <Select
          value={form.category}
          onValueChange={(value) =>
            update("category", value as EventCategory)
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.values(EventCategory).map((category) => (
              <SelectItem key={category} value={category}>
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Cover image URL</Label>
        <Input
          type="url"
          value={form.coverImageUrl}
          onChange={(e) => update("coverImageUrl", e.target.value)}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Start date and time</Label>
          <Input
            type="datetime-local"
            value={form.startAt}
            onChange={(e) => update("startAt", e.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <Label>End date and time</Label>
          <Input
            type="datetime-local"
            value={form.endAt}
            onChange={(e) => update("endAt", e.target.value)}
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Event mode</Label>
        <Select
          value={form.mode}
          onValueChange={(value) => {
            const mode = value as EventMode;
            update("mode", mode);

            if (mode === EventMode.ONLINE) {
              update("venue", "");
            } else {
              update("meetingUrl", "");
            }
          }}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={EventMode.ONLINE}>Online</SelectItem>
            <SelectItem value={EventMode.OFFLINE}>Offline</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {form.mode === EventMode.OFFLINE ? (
        <div className="space-y-2">
          <Label>Venue</Label>
          <Input
            value={form.venue}
            onChange={(e) => update("venue", e.target.value)}
            required
          />
        </div>
      ) : (
        <div className="space-y-2">
          <Label>Meeting URL</Label>
          <Input
            type="url"
            value={form.meetingUrl}
            onChange={(e) => update("meetingUrl", e.target.value)}
            required
          />
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Ticket price (₹)</Label>
          <Input
            type="number"
            min="0"
            step="0.01"
            value={form.priceInPaise / 100}
            onChange={(e) =>
              update(
                "priceInPaise",
                Math.round(Number(e.target.value) * 100)
              )
            }
          />
        </div>

        <div className="space-y-2">
          <Label>Capacity</Label>
          <Input
            type="number"
            min="1"
            value={form.capacity}
            onChange={(e) =>
              update("capacity", Math.max(1, Number(e.target.value)))
            }
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Status</Label>
        <Select
          value={form.status ?? EventStatus.PUBLISHED}
          onValueChange={(value) =>
            update("status", value as EventStatus)
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={EventStatus.DRAFT}>Draft</SelectItem>
            <SelectItem value={EventStatus.PUBLISHED}>
              Published
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button type="submit" disabled={saving}>
        {saving ? "Saving..." : "Save event"}
      </Button>
    </form>
  );
}