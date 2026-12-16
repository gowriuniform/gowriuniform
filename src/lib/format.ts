export function formatINR(n: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
}

export const REGION_LABEL: Record<string, string> = {
  pan: "Pan-India",
  north: "Popular in North",
  south: "Popular in South",
  west: "Maharashtra / West",
  east: "East / Bengal style",
  hills: "Hills / winter",
};
