import { cn } from "@/lib/cn";
import type { Dictionary } from "@/i18n/getDictionary";
import type { StockStatus } from "@/types";

const statusStyles: Record<StockStatus, string> = {
  "in-stock": "bg-success-container text-on-success-container",
  limited: "bg-warning-container text-on-warning-container",
  "new-arrival": "bg-primary-container text-on-primary-container",
  "sold-out": "bg-error-container text-on-error-container",
};

export function StatusBadge({
  status,
  dict,
  className,
}: {
  status: StockStatus;
  dict: Dictionary;
  className?: string;
}) {
  const label: Record<StockStatus, string> = {
    "in-stock": dict.common.inStock,
    limited: dict.common.limited,
    "new-arrival": dict.common.newArrival,
    "sold-out": dict.common.soldOut,
  };
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-1 rounded-sm font-label text-label-sm",
        statusStyles[status],
        className,
      )}
    >
      {label[status]}
    </span>
  );
}

export function Badge({
  children,
  tone = "primary",
  className,
}: {
  children: React.ReactNode;
  tone?: "primary" | "accent" | "neutral";
  className?: string;
}) {
  const tones = {
    primary: "bg-primary-container text-on-primary-container",
    accent: "bg-accent/15 text-accent",
    neutral: "bg-surface-container-high text-on-surface-variant",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-1 rounded-sm font-label text-label-sm",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
