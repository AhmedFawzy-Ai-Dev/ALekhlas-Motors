"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/types";
import type { Dictionary } from "@/i18n/getDictionary";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "@/components/ui/Icon";
import { useShowroomStore } from "@/store/useShowroomStore";

export function MobileNav({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const pathname = usePathname() || `/${locale}`;
  const hydrated = useShowroomStore((s) => s.hydrated);
  const favCount = useShowroomStore((s) => s.favorites.length);

  const items: { key: string; href: string; icon: IconName; label: string }[] = [
    { key: "home", href: `/${locale}`, icon: "Store", label: dict.tabbar.home },
    { key: "catalog", href: `/${locale}/catalog`, icon: "Bike", label: dict.tabbar.catalog },
    { key: "installments", href: `/${locale}/installments`, icon: "Calculator", label: dict.tabbar.installments },
    { key: "favorites", href: `/${locale}/catalog?favorites=1`, icon: "Heart", label: dict.tabbar.favorites },
  ];

  const isActive = (href: string) => {
    const b = href.split(/[?#]/)[0] ?? href;
    if (b === `/${locale}`) return pathname === `/${locale}`;
    return pathname.startsWith(b);
  };

  return (
    <nav
      aria-label="Mobile bottom"
      className="fixed inset-x-0 bottom-0 z-40 h-16 border-t border-brand-blue bg-midnight-navy text-on-dark-surface lg:hidden"
    >
      <ul className="mx-auto grid h-full max-w-md grid-cols-4">
        {items.map((it) => (
          <li key={it.key} className="flex">
            <Link
              href={it.href}
              className={cn(
                "relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 font-label text-label-sm transition-colors duration-state-change",
                isActive(it.href) ? "text-ice-blue" : "text-on-dark-surface-muted hover:text-ice-blue",
              )}
            >
              <span className="relative">
                <Icon name={it.icon} className="h-5 w-5" />
                {it.key === "favorites" && hydrated && favCount > 0 && (
                  <span className="absolute -top-2 -right-2 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-label-sm text-on-accent tabular-nums">
                    {favCount}
                  </span>
                )}
              </span>
              <span className="w-full truncate px-1 text-center">{it.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
