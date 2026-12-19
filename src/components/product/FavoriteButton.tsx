"use client";

import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";
import { useShowroomStore } from "@/store/useShowroomStore";
import { useToastStore } from "@/store/useToastStore";
import type { Dictionary } from "@/i18n/getDictionary";
import { Icon } from "@/components/ui/Icon";

export function FavoriteButton({
  slug,
  name,
  dict,
  size = "md",
  className,
}: {
  slug: string;
  name: string;
  dict: Dictionary;
  size?: "sm" | "md";
  className?: string;
}) {
  const reduce = useReducedMotion();
  const favorite = useShowroomStore((s) => s.favorites.includes(slug));
  const toggle = useShowroomStore((s) => s.toggleFavorite);
  const push = useToastStore((s) => s.push);

  const dim = size === "sm" ? "w-8 h-8" : "w-9 h-9";

  return (
    <button
      type="button"
      aria-pressed={favorite}
      aria-label={favorite ? `${dict.common.removeFavorite}: ${name}` : `${dict.common.favorite}: ${name}`}
      onClick={() => {
        const r = toggle(slug);
        push(r === "added" ? dict.toast.added : dict.toast.removed, "success");
      }}
      className={cn(
        "inline-flex items-center justify-center rounded-full border transition-colors duration-state-change",
        dim,
        favorite
          ? "border-primary bg-primary-container text-primary"
          : "border-outline-variant bg-surface-container text-on-surface-variant hover:text-primary hover:border-primary",
        className,
      )}
    >
      <motion.span
        key={String(favorite)}
        initial={reduce ? false : { scale: 0.6 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
        className="inline-flex"
      >
        <Icon
          name="Heart"
          className={cn("w-[1.05rem] h-[1.05rem]", favorite && "fill-current")}
        />
      </motion.span>
    </button>
  );
}
