import { Icon } from "@/components/ui/Icon";

/** Route-segment loading state (shown during navigation / streaming). */
export default function Loading() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-midnight-navy" aria-busy="true">
      <span className="text-accent motion-safe:animate-spin" aria-hidden="true">
        <Icon name="Loader" className="h-10 w-10" />
      </span>
      <span className="sr-only">Loading…</span>
    </div>
  );
}
