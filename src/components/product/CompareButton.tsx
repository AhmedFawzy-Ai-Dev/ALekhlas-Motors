"use client";

import { cn } from "@/lib/cn";
import { useShowroomStore } from "@/store/useShowroomStore";
import { useToastStore } from "@/store/useToastStore";
import type { Dictionary } from "@/i18n/getDictionary";
import { Icon } from "@/components/ui/Icon";

export function CompareButton({
  slug,
  name,
  dict,
  className,
}: {
  slug: string;
  name: string;
  dict: Dictionary;
  className?: string;
}) {
  const comparing = useShowroomStore((s) => s.compare.includes(slug));
  const toggle = useShowroomStore((s) => s.toggleCompare);
  const push = useToastStore((s) => s.push);

  return (
    <button
      type="button"
      aria-pressed={comparing}
      aria-label={`${dict.common.compare}: ${name}`}
      onClick={() => {
        const r = toggle(slug);
        if (r === "full") push(dict.toast.compareFull, "info");
        else push(r === "added" ? dict.toast.compareAdded : dict.toast.compareRemoved, "success");
      }}
      className={cn(
        "inline-flex items-center justify-center rounded border px-3 py-2.5 transition-colors duration-state-change",
        comparing
          ? "border-primary bg-primary-container text-on-primary-container"
          : "border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary",
        className,
      )}
    >
      <Icon name={comparing ? "Check" : "GitCompare"} className="w-[1.05rem] h-[1.05rem]" />
    </button>
  );
}
