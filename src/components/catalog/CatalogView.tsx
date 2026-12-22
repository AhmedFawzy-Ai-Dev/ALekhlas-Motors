"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import type { Category, CategoryId, Locale, Motorcycle } from "@/types";
import type { Dictionary } from "@/i18n/getDictionary";
import { interpolate } from "@/i18n/getDictionary";
import { motorcycles as staticMotorcycles } from "@/data/motorcycles";
import { categories as staticCategories } from "@/data/categories";
import { useBrands, useBrandName } from "@/components/providers/BrandsProvider";
import { useShowroomStore } from "@/store/useShowroomStore";
import { applyFilters, sortList, type Filters } from "./filters";
import { FilterSidebar } from "./FilterSidebar";
import { MotorcycleCard } from "@/components/product/MotorcycleCard";
import { StaggerGroup, StaggerItem } from "@/components/motion/Stagger";
import { Icon } from "@/components/ui/Icon";
import { Button } from "@/components/ui/Button";

export function CatalogView({
  locale,
  dict,
  initialCategory,
  initialBrand,
  initialFavorites,
  motorcycles = staticMotorcycles,
  categories = staticCategories,
}: {
  locale: Locale;
  dict: Dictionary;
  initialCategory?: CategoryId;
  initialBrand?: string;
  initialFavorites?: boolean;
  motorcycles?: Motorcycle[];
  categories?: Category[];
}) {
  const favorites = useShowroomStore((s) => s.favorites);
  const hydrated = useShowroomStore((s) => s.hydrated);
  const brands = useBrands();
  const brandName = useBrandName();

  const priceBounds = useMemo(() => {
    const prices = motorcycles.map((m) => m.cashPriceEGP);
    return { min: prices.length ? Math.min(...prices) : 0, max: prices.length ? Math.max(...prices) : 0 };
  }, [motorcycles]);
  const brandCounts = useMemo(
    () =>
      brands.reduce<Record<string, number>>((acc, b) => {
        acc[b.id] = motorcycles.filter((m) => m.brandId === b.id).length;
        return acc;
      }, {}),
    [motorcycles],
  );

  const [filters, setFilters] = useState<Filters>({
    query: "",
    brands: initialBrand ? [initialBrand] : brands.map((b) => b.id),
    category: initialCategory ?? "all",
    engines: [],
    maxPrice: priceBounds.max,
    inStockOnly: false,
    colors: [],
    favoritesOnly: !!initialFavorites,
  });
  const [sort, setSort] = useState("popularity");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const patch = (p: Partial<Filters>) => setFilters((f) => ({ ...f, ...p }));
  const reset = () =>
    setFilters({
      query: "",
      brands: brands.map((b) => b.id),
      category: "all",
      engines: [],
      maxPrice: priceBounds.max,
      inStockOnly: false,
      colors: [],
      favoritesOnly: false,
    });

  const results = useMemo(
    () => sortList(applyFilters(motorcycles, filters, favorites, brandName), sort),
    [motorcycles, filters, favorites, sort],
  );

  const signature = JSON.stringify({ filters, sort });

  return (
    <section className="bg-surface py-section-sm">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-gutter-lg px-page-margin-mobile sm:px-page-margin-desktop lg:grid-cols-12">
        {/* Desktop sidebar */}
        <aside className="hidden rounded-md border border-outline-variant bg-surface-container p-gutter-lg lg:col-span-3 lg:block">
          <FilterSidebar filters={filters} onChange={patch} onReset={reset} brandCounts={brandCounts} priceBounds={priceBounds} categories={categories} locale={locale} dict={dict} />
        </aside>

        <div className="flex flex-col gap-gutter-lg lg:col-span-9">
          {/* Always-rendered results heading keeps the h1 → h2 → h3 order on all
              breakpoints (the sidebar's <h2> is display:none on mobile). */}
          <h2 className="sr-only">{dict.catalog.resultsHeading}</h2>
          {/* Sort bar */}
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm rounded-md border border-outline-variant bg-surface-container px-gutter-lg py-gutter-md">
            <p className="font-body text-body-md tabular-nums text-on-surface-variant">
              {interpolate(dict.catalog.showing, { shown: hydrated || !filters.favoritesOnly ? results.length : 0, total: motorcycles.length })}
            </p>
            <div className="flex items-center gap-gutter-sm">
              <button type="button" onClick={() => setDrawerOpen(true)} className="inline-flex items-center gap-1.5 rounded border border-outline-variant bg-surface px-3 py-1.5 font-label text-label-md text-on-surface lg:hidden">
                <Icon name="SlidersHorizontal" className="h-4 w-4" />
                {dict.catalog.openFilters}
              </button>
              <label htmlFor="sort" className="font-label text-label-md text-on-surface-variant">{dict.catalog.sortBy}</label>
              <select id="sort" value={sort} onChange={(e) => setSort(e.target.value)} className="rounded border border-outline-variant bg-surface px-3 py-1.5 font-body text-body-sm text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-accent">
                <option value="popularity">{dict.catalog.sort.popularity}</option>
                <option value="priceAsc">{dict.catalog.sort.priceAsc}</option>
                <option value="priceDesc">{dict.catalog.sort.priceDesc}</option>
                <option value="newest">{dict.catalog.sort.newest}</option>
              </select>
            </div>
          </div>

          {results.length === 0 ? (
            <div className="rounded-md border border-dashed border-outline-variant bg-surface-container p-section-sm text-center font-body text-body-md text-on-surface-variant">
              {dict.catalog.noResults}
            </div>
          ) : (
            <StaggerGroup key={signature} className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2 xl:grid-cols-3">
              {results.map((m) => (
                <StaggerItem key={m.slug} as="div" className="h-full">
                  <MotorcycleCard m={m} locale={locale} dict={dict} />
                </StaggerItem>
              ))}
            </StaggerGroup>
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div className="fixed inset-0 z-[80] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <button type="button" aria-label={dict.common.close} className="absolute inset-0 bg-midnight-navy/70 backdrop-blur-sm" onClick={() => setDrawerOpen(false)} />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={dict.catalog.filters}
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.3, ease: [0.2, 0, 0, 1] }}
              className="absolute inset-x-0 bottom-0 max-h-[86vh] overflow-y-auto rounded-t-md border-t border-outline-variant bg-surface-container p-gutter-lg"
            >
              <FilterSidebar filters={filters} onChange={patch} onReset={reset} brandCounts={brandCounts} priceBounds={priceBounds} categories={categories} locale={locale} dict={dict} />
              <div className="sticky bottom-0 mt-gutter-lg bg-surface-container pt-gutter-sm">
                <Button variant="primary" size="lg" className="w-full" onClick={() => setDrawerOpen(false)}>
                  {interpolate(dict.catalog.showing, { shown: results.length, total: motorcycles.length })}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
