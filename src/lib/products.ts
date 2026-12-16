import data from "@/data/products.json";

export type Product = {
  id: string;
  name: string;
  cat: string;
  grade: string;
  price: number;
  mrp: number;
  gender: string;
  desc: string;
  tags: string[];
  regions: string[];
  cbse?: boolean;
};

export const PRODUCTS = data as Product[];

export function productById(id: string) {
  return PRODUCTS.find((p) => p.id === id);
}

export function slugify(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|$)/g, "");
}

export function productSlug(p: Product) {
  return `${slugify(p.name)}-${p.id}`;
}

export function findBySlug(slug: string) {
  return PRODUCTS.find((p) => productSlug(p) === slug);
}
