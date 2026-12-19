"use client";

import { AnimatePresence, motion } from "motion/react";
import { useToastStore } from "@/store/useToastStore";
import { surface } from "@/lib/motion";
import { Icon } from "./Icon";

export function Toaster() {
  const toasts = useToastStore((s) => s.toasts);

  return (
    <div
      className="fixed inset-x-0 bottom-4 z-[70] flex flex-col items-center gap-gutter-sm px-page-margin-mobile pointer-events-none sm:bottom-6"
      aria-live="polite"
      aria-atomic="false"
    >
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            variants={surface}
            initial="hidden"
            animate="show"
            exit="exit"
            className="pointer-events-auto inline-flex items-center gap-gutter-sm rounded bg-midnight-navy text-on-dark-surface px-4 py-3 shadow-card-hover border border-brand-blue"
          >
            <Icon
              name={t.variant === "success" ? "Check" : "Info"}
              className="w-4 h-4 text-accent"
            />
            <span className="font-label text-label-md">{t.message}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
