import type { ReactNode } from "react";

import { SearchX } from "lucide-react";

interface Props {
  title: string;
  description: string;
  children?: ReactNode;
}

export default function EmptyState({
  title,
  description,
  children,
}: Props) {
  return (
    <section
      className="
        rounded-2xl
        border
        bg-card
        px-5
        py-12
        text-center
      "
    >
      <SearchX
        aria-hidden
        className="mx-auto mb-4 size-9 text-primary"
      />

      <h2 className="text-xl font-semibold">
        {title}
      </h2>

      <p className="mx-auto mt-2 max-w-md text-muted-foreground">
        {description}
      </p>

      {children && (
        <div className="mt-5">
          {children}
        </div>
      )}
    </section>
  );
}