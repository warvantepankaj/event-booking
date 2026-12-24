import {
  Card,
  CardContent,
} from "@/components/ui/card";

import { Skeleton } from "@/components/ui/skeleton";

export default function EventCardSkeleton() {
  return (
    <Card
      aria-hidden="true"
      className="pt-0"
    >
      {/* Event cover placeholder */}
      <Skeleton className="h-44 rounded-none" />

      <CardContent className="space-y-4">
        {/* Category */}
        <Skeleton className="h-3 w-24" />

        {/* Title */}
        <Skeleton className="h-6 w-4/5" />

        {/* Description */}
        <Skeleton className="h-4 w-full" />

        {/* Date */}
        <Skeleton className="h-4 w-2/3" />

        {/* Location */}
        <Skeleton className="h-4 w-1/2" />

        {/* Price and button */}
        <div className="flex items-center justify-between border-t pt-4">
          <Skeleton className="h-5 w-16" />

          <Skeleton className="h-10 w-28" />
        </div>
      </CardContent>
    </Card>
  );
}