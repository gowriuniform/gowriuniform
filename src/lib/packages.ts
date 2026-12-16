import packages from "@/data/packages.json";
import { PRODUCTS, productById } from "@/lib/products";

export type RawPackage = {
  id: string;
  name: string;
  grade: string;
  discountPercent: number;
  desc: string;
  productIds: string[];
  extraItems: string[];
  cbse?: boolean;
};

export type PricedPackage = RawPackage & {
  baseTotal: number;
  price: number;
  savings: number;
  items: { id: string; name: string; price: number }[];
};

export function pricePackage(raw: RawPackage): PricedPackage {
  const items = raw.productIds
    .map((id) => productById(id))
    .filter(Boolean)
    .map((p) => ({ id: p!.id, name: p!.name, price: p!.price }));

  const baseTotal = items.reduce((s, i) => s + i.price, 0);
  const discount = Math.round(baseTotal * (raw.discountPercent / 100));
  const price = Math.max(0, baseTotal - discount);

  return {
    ...raw,
    baseTotal,
    price,
    savings: discount,
    items,
  };
}

export const PACKAGES: PricedPackage[] = (packages as RawPackage[]).map(pricePackage);

export function packageById(id: string) {
  return PACKAGES.find((p) => p.id === id);
}
