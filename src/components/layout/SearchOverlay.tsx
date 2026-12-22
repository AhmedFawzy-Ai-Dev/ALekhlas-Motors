"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Locale, Motorcycle } from "@/types";
import type { Dictionary } from "@/i18n/getDictionary";
import { motorcycles as staticMotorcycles } from "@/data/motorcycles";
import { useBrandName } from "@/components/providers/BrandsProvider";
import { formatEGP } from "@/lib/format";
import { Icon } from "@/components/ui/Icon";

export function SearchOverlay({
  open,
  onClose,
  locale,
  dict,
  motorcycles = staticMotorcycles,
}: {
  open: boolean;
  onClose: () => void;
  locale: Locale;
  dict: Dictionary;
  motorcycles?: Motorcycle[];
}) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const brandName = useBrandName();

  useEffect(() => {
    if (open) {
      setQuery("");
      const id = window.setTimeout(() => inputRef.current?.focus(), 60);
      return () => window.clearTimeout(id);
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return motorcycles.slice(0, 6);
    return motorcycles.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        brandName(m.brandId).toLowerCase().includes(q),
    );
  }, [query, motorcycles]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-start justify-center p-page-margin-mobile sm:pt-24"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <button
            type="button"
            aria-label={dict.common.close}
            className="absolute inset-0 bg-midnight-navy/70 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={dict.nav.search}
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
            className="relative z-10 w-full max-w-xl overflow-hidden rounded-md border border-outline-variant bg-surface-container shadow-card-hover"
          >
            <div className="flex items-center gap-gutter-sm border-b border-outline-variant px-gutter-lg py-gutter-md">
              <Icon name="Search" className="h-5 w-5 text-outline" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={dict.catalog.searchPlaceholder}
                className="w-full bg-transparent font-body text-body-lg text-on-surface outline-none placeholder:text-outline"
              />
              <button type="button" onClick={onClose} aria-label={dict.common.close} className="text-on-surface-variant hover:text-primary">
                <Icon name="X" className="h-5 w-5" />
              </button>
            </div>
            <ul className="max-h-[50vh] overflow-y-auto p-gutter-sm">
              {results.length === 0 && (
                <li className="px-gutter-md py-gutter-lg text-center font-body text-body-md text-on-surface-variant">
                  {dict.catalog.noResults}
                </li>
              )}
              {results.map((m) => (
                <li key={m.slug}>
                  <Link
                    href={`/${locale}/motorcycles/${m.slug}`}
                    onClick={onClose}
                    className="flex items-center justify-between rounded px-gutter-md py-gutter-sm hover:bg-surface-container-low"
                  >
                    <span className="flex flex-col">
                      <span className="font-title text-title-md text-on-surface">{m.name}</span>
                      <span className="font-body text-body-sm text-on-surface-variant">
                        {brandName(m.brandId)}
                        {m.engineCc ? ` · ${m.engineCc}cc` : ""}
                      </span>
                    </span>
                    <span className="font-label text-label-md tabular-nums text-primary">
                      {formatEGP(m.cashPriceEGP, locale)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
