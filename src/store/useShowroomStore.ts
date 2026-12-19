"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export const COMPARE_MAX = 3;

interface ShowroomState {
  favorites: string[];
  compare: string[];
  hydrated: boolean;
  setHydrated: () => void;
  toggleFavorite: (slug: string) => "added" | "removed";
  isFavorite: (slug: string) => boolean;
  toggleCompare: (slug: string) => "added" | "removed" | "full";
  isComparing: (slug: string) => boolean;
  clearCompare: () => void;
}

export const useShowroomStore = create<ShowroomState>()(
  persist(
    (set, get) => ({
      favorites: [],
      compare: [],
      hydrated: false,
      setHydrated: () => set({ hydrated: true }),
      toggleFavorite: (slug) => {
        const has = get().favorites.includes(slug);
        set((s) => ({
          favorites: has
            ? s.favorites.filter((f) => f !== slug)
            : [...s.favorites, slug],
        }));
        return has ? "removed" : "added";
      },
      isFavorite: (slug) => get().favorites.includes(slug),
      toggleCompare: (slug) => {
        const { compare } = get();
        if (compare.includes(slug)) {
          set({ compare: compare.filter((c) => c !== slug) });
          return "removed";
        }
        if (compare.length >= COMPARE_MAX) return "full";
        set({ compare: [...compare, slug] });
        return "added";
      },
      isComparing: (slug) => get().compare.includes(slug),
      clearCompare: () => set({ compare: [] }),
    }),
    {
      name: "alekhlas-showroom",
      partialize: (s) => ({ favorites: s.favorites, compare: s.compare }),
      onRehydrateStorage: () => (state) => state?.setHydrated(),
    },
  ),
);
