import type { Locale, LocalizedText } from "@/types";

/** Pick the string for the active locale from a LocalizedText pair. */
export function lt(text: LocalizedText, locale: Locale): string {
  return text[locale] ?? text.en;
}
