import uniformsA from "@/data/products-uniforms-a.json";
import uniformsB from "@/data/products-uniforms-b.json";
import other from "@/data/products-other.json";
import supplies from "@/data/products-supplies.json";
import shoes from "@/data/products-shoes.json";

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

export const PRODUCTS = [...uniformsA, ...uniformsB, ...other, ...supplies, ...shoes] as Product[];

export function productById(id: string) {
  return PRODUCTS.find((p) => p.id === id);
}

export function slugify(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export function productSlug(p: Product) {
  return `${slugify(p.name)}-${p.id}`;
}

export function findBySlug(slug: string) {
  return PRODUCTS.find((p) => productSlug(p) === slug);
}
