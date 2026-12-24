import { Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  EventCategory,
  EventMode,
  type EventFilters as Filters,
} from "@/features/events/types/event.types";

// Convert backend values into readable labels
function display(value: string) {
  if (value === "OFFLINE") {
    return "In person";
  }

  return (
    value.charAt(0) +
    value.slice(1).toLowerCase()
  );
}

// Reusable filter dropdown
function FilterSelect<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: T[];
  value?: T;
  onChange: (value?: T) => void;
}) {
  return (
    <Select<string>
      value={value ?? "ALL"}
      onValueChange={(next) =>
        onChange(
          options.find((item) => item === next)
        )
      }
    >
      <SelectTrigger
        aria-label={label}
        className="w-full"
      >
        <SelectValue>
          {value ? display(value) : label}
        </SelectValue>
      </SelectTrigger>

      <SelectContent>
        <SelectItem value="ALL">
          {label}
        </SelectItem>

        {options.map((item) => (
          <SelectItem
            key={item}
            value={item}
          >
            {display(item)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

interface Props {
  filters: Filters;
  onChange: (filters: Filters) => void;
  onReset: () => void;
}

export default function EventFilters({
  filters,
  onChange,
  onReset,
}: Props) {
  // Update selected filter and reset pagination
  function update(patch: Partial<Filters>) {
    onChange({
      ...filters,
      ...patch,
      page: 1,
    });
  }

  const active =
    filters.search ||
    filters.category ||
    filters.mode;

  return (
    <section
      aria-label="Event filters"
      className="
        rounded-2xl
        border
        bg-card
        p-4
        shadow-sm
      "
    >
      <div
        className="
          grid
          gap-3
          md:grid-cols-[2fr_1fr_1fr_auto]
        "
      >
        {/* Search input */}
        <div className="relative min-w-0">
          <Search
            className="
              pointer-events-none
              absolute
              top-3
              left-3
              size-4
              text-muted-foreground
            "
          />

          <Input
            aria-label="Search events"
            placeholder="Search by event title"
            className="px-10"
            maxLength={150}
            value={filters.search ?? ""}
            onChange={(e) =>
              update({
                search:
                  e.target.value || undefined,
              })
            }
          />

          {/* Clear search */}
          {filters.search && (
            <button
              type="button"
              aria-label="Clear search"
              className="
                absolute
                inset-y-0
                right-0
                grid
                w-10
                place-items-center
              "
              onClick={() =>
                update({
                  search: undefined,
                })
              }
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Category dropdown */}
        <FilterSelect
          label="All categories"
          options={Object.values(EventCategory)}
          value={filters.category}
          onChange={(category) =>
            update({ category })
          }
        />

        {/* Event mode dropdown */}
        <FilterSelect
          label="All modes"
          options={Object.values(EventMode)}
          value={filters.mode}
          onChange={(mode) =>
            update({ mode })
          }
        />

        {/* Clear all filters */}
        <Button
          variant="ghost"
          disabled={!active}
          onClick={onReset}
        >
          Clear filters
        </Button>
      </div>

      {/* Active filter badges */}
      {(filters.category || filters.mode) && (
        <div className="mt-3 flex flex-wrap gap-2">
          {(["category", "mode"] as const).map(
            (key) => {
              const value = filters[key];

              if (!value) {
                return null;
              }

              return (
                <button
                  key={key}
                  type="button"
                  aria-label={`Remove ${display(value)}`}
                  className="
                    flex
                    items-center
                    gap-2
                    rounded-full
                    bg-accent
                    px-3
                    py-2
                    text-sm
                    text-accent-foreground
                  "
                  onClick={() =>
                    update({
                      [key]: undefined,
                    })
                  }
                >
                  {display(value)}

                  <X size={14} />
                </button>
              );
            }
          )}
        </div>
      )}
    </section>
  );
}