"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function getInventory() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("inventory")
    .select("*")
    .order("product_id");
  return data || [];
}

export async function getLowStock() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("inventory")
    .select("*")
    .lt("quantity", "low_stock_threshold");
  return data || [];
}

export async function upsertStock(formData: FormData) {
  const supabase = await createClient();
  const product_id = String(formData.get("product_id") || "").trim();
  const size = String(formData.get("size") || "").trim() || null;
  const quantity = Number(formData.get("quantity") || 0);
  const threshold = Number(formData.get("threshold") || 5);

  if (!product_id) return { error: "Product ID required." };

  const { error } = await supabase.from("inventory").upsert(
    { product_id, size, quantity, low_stock_threshold: threshold, updated_at: new Date().toISOString() },
    { onConflict: "product_id,size" }
  );

  if (error) return { error: error.message };

  await supabase.from("inventory_movements").insert({
    product_id,
    size,
    change: quantity,
    reason: "adjustment",
    note: "Manual stock set",
  });

  revalidatePath("/admin/inventory");
  return { ok: true };
}

export async function deductOrderStock(orderId: string) {
  const supabase = await createClient();
  const { data: items } = await supabase
    .from("order_items")
    .select("product_id, size, qty")
    .eq("order_id", orderId);

  if (!items?.length) return;

  for (const item of items) {
    try {
      await supabase.rpc("deduct_stock", {
        p_product_id: item.product_id,
        p_size: item.size || "",
        p_qty: item.qty,
        p_order_id: orderId,
      });
    } catch (e) {
      console.error("[inventory] deduct failed", item, e);
    }
  }
}
