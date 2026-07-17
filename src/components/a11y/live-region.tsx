import type { ReactNode } from "react";

/**
 * Visually-hidden, screen-reader-only live region.
 * Use for async status announcements ("Sending…", "Message sent").
 */
export function LiveRegion({
  children,
  assertive = false,
}: {
  children?: ReactNode;
  assertive?: boolean;
}) {
  return (
    <div
      role="status"
      aria-live={assertive ? "assertive" : "polite"}
      aria-atomic="true"
      className="sr-only"
    >
      {children}
    </div>
  );
}
