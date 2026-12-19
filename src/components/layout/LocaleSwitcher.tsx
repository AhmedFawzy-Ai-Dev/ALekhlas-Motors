"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/types";
import { otherLocale } from "@/i18n/config";
import { cn } from "@/lib/cn";

export function LocaleSwitcher({
  locale,
  label,
  className,
}: {
  locale: Locale;
  label: string;
  className?: string;
}) {
  const pathname = usePathname() || `/${locale}`;
  const target = otherLocale(locale);
  const rest = pathname.replace(/^\/(en|ar)(?=\/|$)/, "");
  const href = `/${target}${rest}` || `/${target}`;

  return (
    <Link
      href={href || `/${target}`}
      hrefLang={target}
      className={cn(
        "inline-flex items-center justify-center rounded border border-brand-blue bg-dark-surface-container px-3 py-1.5 font-label text-label-md text-on-dark-surface transition-colors duration-state-change hover:border-accent",
        className,
      )}
    >
      {label}
    </Link>
  );
}
