"use client";

import { createContext, useContext, type ReactNode } from "react";
import { type SiteSettings, DEFAULT_SETTINGS } from "@/lib/content";

/**
 * Makes the effective, admin-editable site settings (WhatsApp number + social
 * links) available to client components (WhatsApp buttons, etc.). Defaults to the
 * built-in settings so components render correctly outside a provider.
 */
const SettingsContext = createContext<SiteSettings>(DEFAULT_SETTINGS);

export function SiteSettingsProvider({ settings, children }: { settings: SiteSettings; children: ReactNode }) {
  return <SettingsContext.Provider value={settings}>{children}</SettingsContext.Provider>;
}

export function useSiteSettings(): SiteSettings {
  return useContext(SettingsContext);
}

/** The WhatsApp number in international digits (for building a wa.me link). */
export function useWhatsApp(): string {
  return useContext(SettingsContext).whatsapp;
}
