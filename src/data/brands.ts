import type { Brand } from "@/types";

export const brands: Brand[] = [
  { id: "keeway", name: "KEEWAY" },
  { id: "benelli", name: "BENELLI" },
  { id: "morbidelli", name: "MORBIDELLI" },
  { id: "haojiang", name: "HAOJIANG" },
  { id: "dayun", name: "DAYUN" },
  { id: "ktr", name: "KTR", partner: true },
];

export function getBrand(id: string): Brand | undefined {
  return brands.find((b) => b.id === id);
}

export function brandName(id: string): string {
  return getBrand(id)?.name ?? id;
}
