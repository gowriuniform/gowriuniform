"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { FormState } from "./profile";

export async function reorder(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Please log in." };

  const orderId = String(formData.get("orderId") || "");
  if (!orderId) return { error: "Missing order." };

  // Fetch original order items
  const { data: items, error: fetchErr } = await supabase
    .from("order_items")
    .select("product_id, product_name, size, qty, unit_price_inr, child_id")
    .eq("order_id", orderId);

  if (fetchErr || !items?.length) return { error: "Could not load original order." };

  // Create new order
  const total = items.reduce((sum, i) => sum + i.unit_price_inr * i.qty, 0);
  const { data: newOrder, error: orderErr } = await supabase
    .from("orders")
    .insert({
      user_id: user.id,
      status: "pending",
      total_inr: total,
      notes: "Reordered from previous order",
    })
    .select("id")
    .single();

  if (orderErr || !newOrder) return { error: orderErr?.message || "Could not create order." };

  const newItems = items.map((i) => ({
    order_id: newOrder.id,
    product_id: i.product_id,
    product_name: i.product_name,
    size: i.size,
    qty: i.qty,
    unit_price_inr: i.unit_price_inr,
    child_id: i.child_id,
  }));

  const { error: itemsErr } = await supabase.from("order_items").insert(newItems);
  if (itemsErr) return { error: itemsErr.message };

  revalidatePath("/account/orders");
  return { ok: true, message: "Order placed again. Check order history." };
}
