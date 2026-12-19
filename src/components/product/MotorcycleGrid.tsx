import type { Locale, Motorcycle } from "@/types";
import type { Dictionary } from "@/i18n/getDictionary";
import { cn } from "@/lib/cn";
import { StaggerGroup, StaggerItem } from "@/components/motion/Stagger";
import { MotorcycleCard } from "./MotorcycleCard";

export function MotorcycleGrid({
  items,
  locale,
  dict,
  className,
  priorityCount = 0,
}: {
  items: Motorcycle[];
  locale: Locale;
  dict: Dictionary;
  className?: string;
  priorityCount?: number;
}) {
  return (
    <StaggerGroup
      className={cn("grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch", className)}
    >
      {items.map((m, i) => (
        <StaggerItem key={m.slug} as="div" className="h-full">
          <MotorcycleCard m={m} locale={locale} dict={dict} priority={i < priorityCount} />
        </StaggerItem>
      ))}
    </StaggerGroup>
  );
}
