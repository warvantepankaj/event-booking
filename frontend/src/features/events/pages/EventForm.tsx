import {
  useState,
  type FormEvent,
} from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { getErrorMessage } from "@/features/auth/services/auth.api";

import {
  EventCategory,
  EventMode,
  EventStatus,
  type CreateEventInput,
} from "../types/event.types";

interface Props {
  initialData?: CreateEventInput;
  onSubmit: (input: CreateEventInput) => Promise<void>;
}

// Convert backend date into local date input format
function localTime(value?: string) {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  return new Date(
    date.getTime() -
      date.getTimezoneOffset() * 60000
  )
    .toISOString()
    .slice(0, 16);
}

// Reusable dropdown
function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: T[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={label}>
        {label}
      </Label>

      <Select<T>
        value={value}
        onValueChange={(next) => {
          if (next !== null) {
            onChange(next);
          }
        }}
      >
        <SelectTrigger
          id={label}
          className="w-full"
        >
          <SelectValue />
        </SelectTrigger>

        <SelectContent>
          {options.map((item) => (
            <SelectItem
              key={item}
              value={item}
            >
              {item}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export default function EventForm({
  initialData: data,
  onSubmit,
}: Props) {
  const [category, setCategory] =
    useState<EventCategory>(
      data?.category ?? EventCategory.TECHNICAL
    );

  const [mode, setMode] = useState<EventMode>(
    data?.mode ?? EventMode.OFFLINE
  );

  const [status, setStatus] =
    useState<EventStatus>(
      data?.status ?? EventStatus.PUBLISHED
    );

  const [error, setError] = useState("");

  const [saving, setSaving] = useState(false);

  const offline = mode === EventMode.OFFLINE;

  // Handle create and update submission
  async function submit(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (saving) {
      return;
    }

    const fields = new FormData(e.currentTarget);

    const read = (name: string) =>
      String(fields.get(name) ?? "").trim();

    const title = read("title");
    const description = read("description");

    const start = new Date(read("startAt"));
    const end = new Date(read("endAt"));

    const location = read("location");

    // Title validation
    if (title.length < 3) {
      return setError(
        "Enter at least 3 characters for the title."
      );
    }

    // Description validation
    if (description.length < 10) {
      return setError(
        "Enter at least 10 characters for the description."
      );
    }

    // Date validation
    if (!(end > start)) {
      return setError(
        "End time must be after start time."
      );
    }

    // Location validation
    if (!location) {
      return setError(
        offline
          ? "Enter a venue."
          : "Enter a meeting URL."
      );
    }

    // Meeting URL validation
    if (
      !offline &&
      !/^https?:\/\//i.test(location)
    ) {
      return setError(
        "Use an HTTP or HTTPS meeting URL."
      );
    }

    setSaving(true);
    setError("");

    try {
      await onSubmit({
        title,
        description,
        category,
        mode,
        status,

        startAt: start.toISOString(),
        endAt: end.toISOString(),

        coverImageUrl:
          read("cover") || undefined,

        venue: offline
          ? location
          : undefined,

        meetingUrl: offline
          ? undefined
          : location,

        priceInPaise: Math.round(
          Number(read("price")) * 100
        ),

        capacity: Number(read("capacity")),
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="space-y-4 rounded-xl border bg-card p-5"
    >
      {/* Event title */}
      <Label htmlFor="title">
        Event title
      </Label>

      <Input
        id="title"
        name="title"
        defaultValue={data?.title}
        maxLength={150}
        required
      />

      {/* Description */}
      <Label htmlFor="description">
        Description
      </Label>

      <Textarea
        id="description"
        name="description"
        defaultValue={data?.description}
        rows={5}
        maxLength={5000}
        required
      />

      {/* Category */}
      <Choice
        label="Category"
        value={category}
        options={Object.values(EventCategory)}
        onChange={setCategory}
      />

      {/* Event cover */}
      <Label htmlFor="cover">
        Cover image URL (optional)
      </Label>

      <Input
        id="cover"
        name="cover"
        type="url"
        defaultValue={data?.coverImageUrl}
      />

      {/* Date and time */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <Label htmlFor="startAt">
            Starts
          </Label>

          <Input
            id="startAt"
            name="startAt"
            type="datetime-local"
            defaultValue={localTime(data?.startAt)}
            required
          />
        </div>

        <div className="min-w-0 space-y-2">
          <Label htmlFor="endAt">
            Ends
          </Label>

          <Input
            id="endAt"
            name="endAt"
            type="datetime-local"
            defaultValue={localTime(data?.endAt)}
            required
          />
        </div>
      </div>

      {/* Event mode */}
      <Choice
        label="Mode"
        value={mode}
        options={Object.values(EventMode)}
        onChange={setMode}
      />

      {/* Venue or meeting URL */}
      <Label htmlFor="location">
        {offline ? "Venue" : "Meeting URL"}
      </Label>

      <Input
        key={mode}
        id="location"
        name="location"
        type={offline ? "text" : "url"}
        defaultValue={
          offline
            ? data?.venue
            : data?.meetingUrl
        }
        maxLength={offline ? 300 : undefined}
        required
      />

      {/* Ticket price */}
      <Label htmlFor="price">
        Ticket price (₹)
      </Label>

      <Input
        id="price"
        name="price"
        type="number"
        min={0}
        step="0.01"
        defaultValue={
          (data?.priceInPaise ?? 0) / 100
        }
        required
      />

      {/* Event capacity */}
      <Label htmlFor="capacity">
        Capacity
      </Label>

      <Input
        id="capacity"
        name="capacity"
        type="number"
        min={1}
        step={1}
        defaultValue={data?.capacity ?? 1}
        required
      />

      {/* Event status */}
      <Choice
        label="Status"
        value={status}
        onChange={setStatus}
        options={
          data?.status === "ARCHIVED"
            ? Object.values(EventStatus)
            : ["DRAFT", "PUBLISHED"]
        }
      />

      {/* Error message */}
      {error && (
        <p
          role="alert"
          className="text-destructive"
        >
          {error}
        </p>
      )}

      {/* Submit button */}
      <Button
        type="submit"
        disabled={saving}
      >
        {saving ? "Saving…" : "Save event"}
      </Button>
    </form>
  );
}