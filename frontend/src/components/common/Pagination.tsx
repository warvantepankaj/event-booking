import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { Button } from "@/components/ui/button";

interface Props {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  label?: string;
  disabled?: boolean;
}

export default function Pagination({
  page,
  totalPages,
  onChange,
  label = "Pagination",
  disabled = false,
}: Props) {
  // Hide pagination when there is only one page
  if (totalPages <= 1 && page === 1) {
    return null;
  }

  return (
    <nav
      aria-label={label}
      className="
        flex
        flex-wrap
        items-center
        justify-center
        gap-3
        text-sm
      "
    >
      {/* Previous page */}
      <Button
        variant="outline"
        aria-label="Previous page"
        disabled={disabled || page <= 1}
        onClick={() =>
          onChange(
            Math.max(
              1,
              Math.min(page - 1, totalPages)
            )
          )
        }
      >
        <ChevronLeft />

        <span className="hidden sm:inline">
          Previous
        </span>
      </Button>

      {/* Current page */}
      <span aria-live="polite">
        {page > totalPages
          ? "End of results"
          : `Page ${page} of ${totalPages}`}
      </span>

      {/* Next page */}
      <Button
        variant="outline"
        aria-label="Next page"
        disabled={disabled || page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        <span className="hidden sm:inline">
          Next
        </span>

        <ChevronRight />
      </Button>
    </nav>
  );
}