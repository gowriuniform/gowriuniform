export type SizeRow = { size: string; chest: number; waist?: number; age?: string };

/** Indian school numeric sizes — size number ≈ chest inches */
export const SCHOOL_SIZE_CHART: SizeRow[] = [
  { size: "22", chest: 22, waist: 20, age: "3–4" },
  { size: "24", chest: 24, waist: 21, age: "4–5" },
  { size: "26", chest: 26, waist: 22, age: "5–6" },
  { size: "28", chest: 28, waist: 24, age: "6–7" },
  { size: "30", chest: 30, waist: 25, age: "7–8" },
  { size: "32", chest: 32, waist: 26, age: "8–10" },
  { size: "34", chest: 34, waist: 28, age: "10–12" },
  { size: "36", chest: 36, waist: 30, age: "12–14" },
  { size: "38", chest: 38, waist: 32, age: "14–16" },
  { size: "40", chest: 40, waist: 34, age: "16+" },
  { size: "42", chest: 42, waist: 36, age: "Adult S" },
  { size: "44", chest: 44, waist: 38, age: "Adult M" },
];

export const MED_SIZE_CHART: SizeRow[] = [
  { size: "XS", chest: 34 },
  { size: "S", chest: 36 },
  { size: "M", chest: 38 },
  { size: "L", chest: 40 },
  { size: "XL", chest: 42 },
  { size: "XXL", chest: 44 },
  { size: "3XL", chest: 46 },
];

export function recommendSchoolSize(
  chestIn: number,
  fit: "slim" | "regular" | "relaxed" = "regular"
) {
  const offset = fit === "slim" ? -1 : fit === "relaxed" ? 1 : 0;
  const target = chestIn + offset;
  let best = SCHOOL_SIZE_CHART[0];
  let bestDiff = Math.abs(best.chest - target);
  for (const row of SCHOOL_SIZE_CHART) {
    const d = Math.abs(row.chest - target);
    if (d < bestDiff) {
      best = row;
      bestDiff = d;
    }
  }
  return best;
}
