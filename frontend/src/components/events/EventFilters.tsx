import { useEffect, useState } from "react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

import {
  EventCategory,
  EventMode,
  type EventFilters as Filters,
} from "@/features/events/types/event.types";

interface Props {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

export default function EventFilters({
  filters,
  onChange,
}: Props) {
  const [search, setSearch] = useState(
    filters.search ?? ""
  );

  // Debounced search
  useEffect(() => {
    const value = search.trim() || undefined;

    if (value === filters.search) {
      return;
    }

    const timer = setTimeout(() => {
      onChange({
        ...filters,
        page: 1,
        search: value,
      });
    }, 350);

    return () => clearTimeout(timer);
  }, [search, filters, onChange]);

  return (
    <div className="grid gap-3 rounded-xl border bg-card p-4 md:grid-cols-[2fr_1fr_1fr_auto]">
      {/* Search */}
      <Input
        type="search"
        aria-label="Search events"
        placeholder="Search events…"
        maxLength={150}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* Category filter */}
      <Select<string>
        value={filters.category ?? "ALL"}
        onValueChange={(value) =>
          onChange({
            ...filters,
            page: 1,
            category: Object.values(EventCategory).find(
              (category) => category === value
            ),
          })
        }
      >
        <SelectTrigger
          aria-label="Category"
          className="w-full"
        >
          <SelectValue>
            {filters.category ?? "All categories"}
          </SelectValue>
        </SelectTrigger>

        <SelectContent>
          <SelectItem value="ALL">
            All categories
          </SelectItem>

          {Object.values(EventCategory).map(
            (category) => (
              <SelectItem
                key={category}
                value={category}
              >
                {category}
              </SelectItem>
            )
          )}
        </SelectContent>
      </Select>

      {/* Event mode filter */}
      <Select<string>
        value={filters.mode ?? "ALL"}
        onValueChange={(value) =>
          onChange({
            ...filters,
            page: 1,
            mode: Object.values(EventMode).find(
              (mode) => mode === value
            ),
          })
        }
      >
        <SelectTrigger
          aria-label="Event mode"
          className="w-full"
        >
          <SelectValue>
            {filters.mode ?? "All modes"}
          </SelectValue>
        </SelectTrigger>

        <SelectContent>
          <SelectItem value="ALL">
            All modes
          </SelectItem>

          {Object.values(EventMode).map((mode) => (
            <SelectItem key={mode} value={mode}>
              {mode}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Reset filters */}
      <Button
        variant="outline"
        onClick={() => {
          setSearch("");

          onChange({
            page: 1,
            limit: filters.limit ?? 10,
          });
        }}
      >
        Clear filters
      </Button>
    </div>
  );
}