"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { Brand } from "@/types";
import { brands as staticBrands } from "@/data/brands";

/**
 * Makes the EFFECTIVE brand list (static base + admin-created brands) available
 * to client components, so an admin-added manufacturer shows its real name
 * everywhere without threading props through every card/filter. The default is
 * the static list, so components still render correctly outside a provider.
 */
const BrandsContext = createContext<Brand[]>(staticBrands);

export function BrandsProvider({ brands, children }: { brands: Brand[]; children: ReactNode }) {
  return <BrandsContext.Provider value={brands}>{children}</BrandsContext.Provider>;
}

export function useBrands(): Brand[] {
  return useContext(BrandsContext);
}

/** Returns a stable `(brandId) => display name` resolver (falls back to the id). */
export function useBrandName(): (id: string) => string {
  const brands = useContext(BrandsContext);
  return useMemo(() => {
    const map = new Map(brands.map((b) => [b.id, b.name]));
    return (id: string) => map.get(id) ?? id;
  }, [brands]);
}
