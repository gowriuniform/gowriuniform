import data from "@/data/schools.json";

export type School = {
  name: string;
  style: string;
  kits: string[];
  region: string;
};

export const SCHOOLS = data as School[];
