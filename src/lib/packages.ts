import packages from "@/data/packages.json";

export type Package = {
  id: string;
  name: string;
  grade: string;
  price: number;
  mrp: number;
  desc: string;
  includes: string[];
  cbse?: boolean;
};

export const PACKAGES = packages as Package[];

export function packageById(id: string) {
  return PACKAGES.find((p) => p.id === id);
}
