import type { EventFilters as EventFiltersType } from "../../features/events/types/event.types";
import { EventCategory, EventMode } from "../../features/events/types/event.types";

import { Input } from "../ui/input";
import { Button } from "../ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";

interface Props {
  filters: EventFiltersType;
  onChange: (filters: EventFiltersType) => void;
}

export default function EventFilters({
  filters,
  onChange,
}: Props) {
  const update = (key: keyof EventFiltersType, value: string) => {
    onChange({
      ...filters,
      page: 1,
      [key]: value === "ALL" || value === "" ? undefined : value,
    });
  };

  return (
    <div className="grid gap-3 rounded-lg border p-4 md:grid-cols-4">
      <Input
        placeholder="Search events..."
        value={filters.search ?? ""}
        onChange={(e) => update("search", e.target.value)}
      />

      <Select
        value={filters.category ?? "ALL"}
        onValueChange={(value) => update("category", value)}
      >
        <SelectTrigger>
          <SelectValue placeholder="Category" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">All categories</SelectItem>
          {Object.values(EventCategory).map((category) => (
            <SelectItem key={category} value={category}>
              {category}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={filters.mode ?? "ALL"}
        onValueChange={(value) => update("mode", value)}
      >
        <SelectTrigger>
          <SelectValue placeholder="Mode" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">All modes</SelectItem>
          {Object.values(EventMode).map((mode) => (
            <SelectItem key={mode} value={mode}>
              {mode}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Button
        variant="outline"
        onClick={() => onChange({ page: 1, limit: 10 })}
      >
        Clear filters
      </Button>
    </div>
  );
}