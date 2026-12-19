import type { Branch } from "@/types";

export const branches: Branch[] = [
  {
    id: "nasr-city",
    name: { en: "Nasr City Flagship", ar: "فرع مدينة نصر الرئيسي" },
    city: { en: "Cairo", ar: "القاهرة" },
    indicative: true,
  },
  {
    id: "giza",
    name: { en: "Giza Showroom", ar: "معرض الجيزة" },
    city: { en: "Giza", ar: "الجيزة" },
    indicative: true,
  },
  {
    id: "alexandria",
    name: { en: "Alexandria Distribution Hub", ar: "مركز توزيع الإسكندرية" },
    city: { en: "Alexandria", ar: "الإسكندرية" },
    indicative: true,
  },
];

export function getBranch(id: string): Branch | undefined {
  return branches.find((b) => b.id === id);
}
