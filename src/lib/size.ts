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

/** Indian kids school shoe sizes (UK-style numbering used by most Indian school shoe brands) */
export type ShoeSizeRow = {
  size: string;
  footCm: string;
  uk: string;
  eu: string;
  age: string;
};

export const SHOE_SIZE_CHART: ShoeSizeRow[] = [
  { size: "1", footCm: "13.0", uk: "1", eu: "32", age: "3–4" },
  { size: "2", footCm: "13.7", uk: "2", eu: "33", age: "4–5" },
  { size: "3", footCm: "14.5", uk: "3", eu: "34", age: "5–6" },
  { size: "4", footCm: "15.2", uk: "4", eu: "35", age: "6–7" },
  { size: "5", footCm: "16.0", uk: "5", eu: "36", age: "7–8" },
  { size: "6", footCm: "16.8", uk: "6", eu: "37", age: "8–9" },
  { size: "7", footCm: "17.5", uk: "7", eu: "38", age: "9–10" },
  { size: "8", footCm: "18.3", uk: "8", eu: "39", age: "10–11" },
  { size: "9", footCm: "19.0", uk: "9", eu: "40", age: "11–12" },
  { size: "10", footCm: "19.8", uk: "10", eu: "41", age: "12–13" },
  { size: "11", footCm: "20.5", uk: "11", eu: "42", age: "13–14" },
  { size: "12", footCm: "21.3", uk: "12", eu: "43", age: "14–15" },
  { size: "13", footCm: "22.0", uk: "13", eu: "44", age: "15+" },
];

export function recommendShoeSize(footCm: number) {
  let best = SHOE_SIZE_CHART[0];
  let bestDiff = Math.abs(parseFloat(best.footCm) - footCm);
  for (const row of SHOE_SIZE_CHART) {
    const d = Math.abs(parseFloat(row.footCm) - footCm);
    if (d < bestDiff) {
      best = row;
      bestDiff = d;
    }
  }
  return best;
}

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
