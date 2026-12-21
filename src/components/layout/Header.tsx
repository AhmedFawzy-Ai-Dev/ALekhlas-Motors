"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import type { Locale, Motorcycle } from "@/types";
import type { Dictionary } from "@/i18n/getDictionary";
import { cn } from "@/lib/cn";
import { motorcycles as staticMotorcycles } from "@/data/motorcycles";
import { useShowroomStore } from "@/store/useShowroomStore";
import { Icon } from "@/components/ui/Icon";
import { LocaleSwitcher } from "./LocaleSwitcher";
import { SearchOverlay } from "./SearchOverlay";

export function Header({
  locale,
  dict,
  motorcycles = staticMotorcycles,
}: {
  locale: Locale;
  dict: Dictionary;
  motorcycles?: Motorcycle[];
}) {
  const pathname = usePathname() || `/${locale}`;
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const hydrated = useShowroomStore((s) => s.hydrated);
  const favCount = useShowroomStore((s) => s.favorites.length);

  useEffect(() => {
    useShowroomStore.getState().setHydrated();
  }, []);

  useEffect(() => setMenuOpen(false), [pathname]);

  const nav = [
    { key: "home", href: `/${locale}` },
    { key: "motorcycles", href: `/${locale}/catalog` },
    { key: "scooters", href: `/${locale}/catalog?category=scooter` },
    { key: "brands", href: `/${locale}#brands` },
    { key: "installments", href: `/${locale}/installments` },
    { key: "offers", href: `/${locale}#offers` },
    { key: "wholesale", href: `/${locale}#wholesale` },
    { key: "branches", href: `/${locale}#branches` },
    { key: "contact", href: `/${locale}#footer` },
  ] as const;

  const base = (href: string) => href.split(/[?#]/)[0] ?? href;
  const isActive = (href: string) => {
    const b = base(href);
    if (b === `/${locale}`) return pathname === `/${locale}`;
    return pathname.startsWith(b);
  };

  const favHref = `/${locale}/catalog?favorites=1`;

  return (
    <header className="sticky top-0 z-50 border-b border-brand-blue bg-midnight-navy text-on-dark-surface">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-gutter-md px-page-margin-mobile sm:px-page-margin-desktop">
        <Link href={`/${locale}`} className="flex shrink-0 items-center">
          <Image
            src={locale === "ar" ? "/brand/logo-ar.png" : "/brand/logo-en.png"}
            alt={`${dict.brand.name} — ${dict.brand.nameArabic}`}
            width={184}
            height={140}
            priority
            className="h-16 w-auto object-contain"
          />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-5 xl:flex">
          {nav.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              data-active={isActive(item.href)}
              className={cn(
                "nav-link-anim whitespace-nowrap py-1 font-label text-label-md transition-colors duration-state-change",
                isActive(item.href) ? "text-ice-blue" : "text-on-dark-surface hover:text-ice-blue",
              )}
            >
              {dict.nav[item.key]}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-gutter-sm">
          <LocaleSwitcher locale={locale} label={dict.nav.switchLang} className="hidden sm:inline-flex" />
          <button
            type="button"
            aria-label={dict.nav.search}
            onClick={() => setSearchOpen(true)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-brand-blue bg-dark-surface-container text-on-dark-surface transition-colors duration-state-change hover:border-accent"
          >
            <Icon name="Search" className="h-[1.05rem] w-[1.05rem]" />
          </button>
          <Link
            href={favHref}
            aria-label={dict.nav.favorites}
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-brand-blue bg-dark-surface-container text-on-dark-surface transition-colors duration-state-change hover:border-accent"
          >
            <Icon name="Heart" className="h-[1.05rem] w-[1.05rem]" />
            {hydrated && favCount > 0 && (
              <span className="absolute -top-1 ltr:-right-1 rtl:-left-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 font-label text-label-sm text-on-accent tabular-nums">
                {favCount}
              </span>
            )}
          </Link>
          <button
            type="button"
            aria-label={dict.nav.menu}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-brand-blue bg-dark-surface-container text-on-dark-surface xl:hidden"
          >
            <Icon name={menuOpen ? "X" : "Menu"} className="h-[1.15rem] w-[1.15rem]" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
            className="overflow-hidden border-t border-brand-blue xl:hidden"
          >
            <nav aria-label="Mobile" className="mx-auto grid max-w-7xl grid-cols-2 gap-gutter-xs px-page-margin-mobile py-gutter-md">
              {nav.map((item) => (
                <Link
                  key={item.key}
                  href={item.href}
                  className={cn(
                    "rounded px-3 py-2.5 font-label text-label-md transition-colors duration-state-change",
                    isActive(item.href)
                      ? "bg-dark-surface-container text-ice-blue"
                      : "text-on-dark-surface hover:bg-dark-surface-container",
                  )}
                >
                  {dict.nav[item.key]}
                </Link>
              ))}
              <div className="col-span-2 pt-gutter-xs">
                <LocaleSwitcher locale={locale} label={dict.nav.switchLang} className="w-full justify-center" />
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} locale={locale} dict={dict} motorcycles={motorcycles} />
    </header>
  );
}
