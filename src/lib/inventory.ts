import { createClient } from "@/lib/supabase/server";

export type StockRow = {
  product_id: string;
  size: string | null;
  quantity: number;
  low_stock_threshold: number;
};

export async function getStockForProduct(productId: string): Promise<StockRow[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("inventory")
    .select("product_id, size, quantity, low_stock_threshold")
    .eq("product_id", productId);
  return (data || []) as StockRow[];
}

export function stockForSize(rows: StockRow[], size?: string): StockRow | undefined {
  if (!size) return rows.find((r) => !r.size) || rows[0];
  return rows.find((r) => r.size === size);
}

export function isOutOfStock(row?: StockRow): boolean {
  return !!row && row.quantity <= 0;
}
