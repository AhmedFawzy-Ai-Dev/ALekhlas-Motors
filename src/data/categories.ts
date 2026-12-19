import type { Category } from "@/types";

export const categories: Category[] = [
  {
    id: "sport",
    name: { en: "Sport", ar: "رياضية" },
    tagline: { en: "Track-inspired fairings", ar: "هياكل مستوحاة من الحلبة" },
    icon: "Gauge",
  },
  {
    id: "naked",
    name: { en: "Naked & Street", ar: "نيكد وستريت" },
    tagline: { en: "Agile daily performance", ar: "أداء يومي رشيق" },
    icon: "Bike",
  },
  {
    id: "cruiser",
    name: { en: "Cruiser", ar: "كروزر" },
    tagline: { en: "Relaxed highway stance", ar: "وضعية مريحة للطرق" },
    icon: "Route",
  },
  {
    id: "adventure",
    name: { en: "Adventure", ar: "أدفنشر" },
    tagline: { en: "All-road capability", ar: "قدرة على كل الطرق" },
    icon: "Mountain",
  },
  {
    id: "scooter",
    name: { en: "Scooter", ar: "سكوتر" },
    tagline: { en: "Automatic city mobility", ar: "تنقّل أوتوماتيكي بالمدينة" },
    icon: "Zap",
  },
  {
    id: "electric",
    name: { en: "Electric", ar: "كهربائية" },
    tagline: { en: "Zero-emission commuting", ar: "تنقّل بلا انبعاثات" },
    icon: "BatteryCharging",
  },
];

export function getCategory(id: string): Category | undefined {
  return categories.find((c) => c.id === id);
}
