import { useState } from "react";

import {
  CalendarDays,
  CodeXml,
  Cpu,
  Music,
  Presentation,
  Trophy,
  Wrench,
} from "lucide-react";

import type {
  Event,
} from "@/features/events/types/event.types";

// Category-based fallback covers
const covers = {
  TECHNICAL: [
    Cpu,
    "from-blue-800 to-cyan-600",
  ],

  CULTURAL: [
    Music,
    "from-fuchsia-800 to-rose-500",
  ],

  SPORTS: [
    Trophy,
    "from-emerald-800 to-teal-500",
  ],

  WORKSHOP: [
    Wrench,
    "from-violet-800 to-indigo-500",
  ],

  SEMINAR: [
    Presentation,
    "from-sky-800 to-blue-500",
  ],

  HACKATHON: [
    CodeXml,
    "from-slate-900 to-violet-600",
  ],

  OTHER: [
    CalendarDays,
    "from-slate-700 to-indigo-500",
  ],
} as const;

// Only required event properties
type Props = Pick<
  Event,
  "category" | "coverImageUrl"
>;

export default function EventCover({
  category,
  coverImageUrl,
}: Props) {
  const [failedUrl, setFailedUrl] = useState("");

  const url = coverImageUrl?.trim();

  const [Icon, gradient] =
    covers[category] ?? covers.OTHER;

  // Display organizer-provided cover image
  if (url && url !== failedUrl) {
    return (
      <img
        src={url}
        alt=""
        loading="lazy"
        className="h-full w-full object-cover"
        onError={() => setFailedUrl(url)}
      />
    );
  }

  // Display category-based fallback
  return (
    <div
      aria-hidden="true"
      className={`
        relative
        grid
        h-full
        place-items-center
        overflow-hidden
        bg-linear-to-br
        text-white
        ${gradient}
      `}
    >
      {/* Decorative background */}
      <div
        className="
          absolute
          -top-32
          -right-16
          size-72
          rounded-full
          border-32
          border-white/10
        "
      />

      <div
        className="
          absolute
          -bottom-32
          -left-16
          size-64
          rounded-full
          border-32
          border-white/10
        "
      />

      {/* Category icon */}
      <Icon
        className="relative size-14"
        strokeWidth={1.5}
      />
    </div>
  );
}