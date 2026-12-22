"use client";

import type { Category, Locale } from "@/types";
import type { Dictionary } from "@/i18n/getDictionary";
import { cn } from "@/lib/cn";
import { lt } from "@/lib/localize";
import { useBrands } from "@/components/providers/BrandsProvider";
import { categories as staticCategories } from "@/data/categories";
import { formatNumber } from "@/lib/format";
import { colorBuckets, engineBuckets, type Filters } from "./filters";
import { Icon } from "@/components/ui/Icon";

export function FilterSidebar({
  filters,
  onChange,
  onReset,
  brandCounts,
  priceBounds,
  categories = staticCategories,
  locale,
  dict,
}: {
  filters: Filters;
  onChange: (patch: Partial<Filters>) => void;
  onReset: () => void;
  brandCounts: Record<string, number>;
  priceBounds: { min: number; max: number };
  categories?: Category[];
  locale: Locale;
  dict: Dictionary;
}) {
  const brands = useBrands();
  const toggleArray = <T,>(arr: T[], v: T): T[] => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex items-center justify-between border-b border-outline-variant pb-3">
        <h2 className="font-title text-title-md text-on-surface">{dict.catalog.filters}</h2>
        <button type="button" onClick={onReset} className="font-label text-label-sm text-primary hover:underline">
          {dict.catalog.reset}
        </button>
      </div>

      {/* Search */}
      <label className="flex flex-col gap-gutter-xs">
        <span className="font-label text-label-md text-on-surface">{dict.catalog.searchLabel}</span>
        <div className="relative flex items-center">
          <Icon name="Search" className="pointer-events-none absolute ltr:left-3 rtl:right-3 h-4 w-4 text-outline" />
          <input
            type="search"
            value={filters.query}
            onChange={(e) => onChange({ query: e.target.value })}
            placeholder={dict.catalog.searchPlaceholder}
            className="w-full rounded border border-outline-variant bg-surface px-3 ltr:pl-9 rtl:pr-9 py-2 font-body text-body-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>
      </label>

      {/* Brand */}
      <div className="flex flex-col gap-gutter-sm border-t border-outline-variant pt-4">
        <h3 className="font-label text-label-md text-on-surface">{dict.catalog.brand}</h3>
        {brands.map((b) => (
          <label key={b.id} className="flex cursor-pointer items-center justify-between text-body-sm text-on-surface-variant">
            <span className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={filters.brands.includes(b.id)}
                onChange={() => onChange({ brands: toggleArray(filters.brands, b.id) })}
                className="rounded border-outline-variant text-primary focus:ring-accent"
              />
              <span>{b.name}</span>
            </span>
            <span className="font-label text-label-sm tabular-nums text-outline">{brandCounts[b.id] ?? 0}</span>
          </label>
        ))}
      </div>

      {/* Category */}
      <div className="flex flex-col gap-gutter-sm border-t border-outline-variant pt-4">
        <h3 className="font-label text-label-md text-on-surface">{dict.catalog.category}</h3>
        <div className="flex flex-wrap gap-1.5">
          <Chip active={filters.category === "all"} onClick={() => onChange({ category: "all" })}>{dict.catalog.all}</Chip>
          {categories.map((c) => (
            <Chip key={c.id} active={filters.category === c.id} onClick={() => onChange({ category: c.id })}>
              {lt(c.name, locale)}
            </Chip>
          ))}
        </div>
      </div>

      {/* Engine */}
      <div className="flex flex-col gap-gutter-sm border-t border-outline-variant pt-4">
        <h3 className="font-label text-label-md text-on-surface">{dict.catalog.engineCapacity}</h3>
        <div className="grid grid-cols-2 gap-1.5">
          {engineBuckets.map((e) => (
            <Chip key={String(e)} active={filters.engines.includes(e)} onClick={() => onChange({ engines: toggleArray(filters.engines, e) })} className="justify-center tabular-nums">
              {e === "300+" ? "300cc+" : `${e}cc`}
            </Chip>
          ))}
        </div>
      </div>

      {/* Price */}
      <div className="flex flex-col gap-gutter-sm border-t border-outline-variant pt-4">
        <h3 className="font-label text-label-md text-on-surface">{dict.catalog.priceRange}</h3>
        <div className="flex items-center justify-between font-body text-body-sm tabular-nums text-on-surface-variant">
          <span>{formatNumber(priceBounds.min, locale)}</span>
          <span>{formatNumber(filters.maxPrice, locale)} {locale === "ar" ? "ج.م" : "EGP"}</span>
        </div>
        <input
          type="range"
          min={priceBounds.min}
          max={priceBounds.max}
          step={1000}
          value={filters.maxPrice}
          onChange={(e) => onChange({ maxPrice: Number(e.target.value) })}
          aria-label={dict.catalog.priceRange}
        />
      </div>

      {/* Availability & Colors */}
      <div className="flex flex-col gap-gutter-sm border-t border-outline-variant pt-4">
        <h3 className="font-label text-label-md text-on-surface">{dict.catalog.availabilityColors}</h3>
        <label className="flex items-center gap-2 font-body text-body-sm text-on-surface-variant">
          <input type="checkbox" checked={filters.inStockOnly} onChange={(e) => onChange({ inStockOnly: e.target.checked })} className="rounded border-outline-variant text-primary focus:ring-accent" />
          <span>{dict.catalog.inStockOnly}</span>
        </label>
        <div className="flex items-center gap-gutter-sm pt-1">
          {colorBuckets.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-label={lt(c.label, locale)}
              aria-pressed={filters.colors.includes(c.id)}
              onClick={() => onChange({ colors: toggleArray(filters.colors, c.id) })}
              className={cn("h-6 w-6 rounded-full transition-transform hover:scale-110", c.border && "border border-outline-variant", filters.colors.includes(c.id) && "ring-2 ring-offset-2 ring-primary")}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function Chip({ active, onClick, children, className }: { active: boolean; onClick: () => void; children: React.ReactNode; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded px-2.5 py-1 font-label text-label-sm transition-colors duration-state-change",
        active ? "bg-primary text-on-primary" : "border border-outline-variant bg-surface text-on-surface-variant hover:border-primary",
        className,
      )}
    >
      {children}
    </button>
  );
}
