"use server";

import { createClient } from "@/lib/supabase/server";
import { notify, orderConfirmationText } from "@/lib/notifications";
import { deductOrderStock } from "./inventory";

export type CheckoutItem = {
  productId: string;
  name: string;
  price: number;
  size?: string;
  qty: number;
  childId?: string;
};

const APP_ID = process.env.CASHFREE_APP_ID;
const SECRET = process.env.CASHFREE_SECRET_KEY;
const MODE = process.env.CASHFREE_MODE || "sandbox";
const BASE = MODE === "production"
  ? "https://api.cashfree.com/pg"
  : "https://sandbox.cashfree.com/pg";

export async function createCashfreeOrder(items: CheckoutItem[], shippingAddress?: string) {
  if (!APP_ID || !SECRET) return { error: "Cashfree keys not configured." };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Please log in to checkout." };
  if (!items.length) return { error: "Cart is empty." };

  const totalInr = items.reduce((s, i) => s + i.price * i.qty, 0);
  const orderId = `gowri_${Date.now()}`;

  const { data: order, error: orderErr } = await supabase
    .from("orders")
    .insert({
      user_id: user.id,
      status: "pending",
      total_inr: totalInr,
      shipping_address: shippingAddress || null,
      notes: `Cashfree order ${orderId}`,
    })
    .select("id")
    .single();

  if (orderErr || !order) return { error: orderErr?.message || "Could not create order." };

  await supabase.from("order_items").insert(
    items.map((i) => ({
      order_id: order.id,
      product_id: i.productId,
      product_name: i.name,
      size: i.size || null,
      qty: i.qty,
      unit_price_inr: i.price,
      child_id: i.childId || null,
    }))
  );

  const returnUrl = `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/account/orders?cf_order=${orderId}&db_order=${order.id}`;

  const res = await fetch(`${BASE}/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-version": "2023-08-01",
      "x-client-id": APP_ID,
      "x-client-secret": SECRET,
    },
    body: JSON.stringify({
      order_id: orderId,
      order_amount: totalInr,
      order_currency: "INR",
      customer_details: {
        customer_id: user.id.slice(0, 50),
        customer_email: user.email,
        customer_phone: "9999999999",
      },
      order_meta: { return_url: returnUrl },
    }),
  });

  const data = await res.json();
  if (!res.ok) return { error: data.message || "Cashfree order failed." };

  return {
    paymentSessionId: data.payment_session_id,
    cashfreeOrderId: data.order_id,
    dbOrderId: order.id,
    mode: MODE,
  };
}

export async function verifyCashfreeOrder(cashfreeOrderId: string, dbOrderId: string) {
  if (!APP_ID || !SECRET) return { error: "Server misconfigured." };

  const res = await fetch(`${BASE}/orders/${cashfreeOrderId}`, {
    headers: {
      "x-api-version": "2023-08-01",
      "x-client-id": APP_ID,
      "x-client-secret": SECRET,
    },
  });
  const data = await res.json();
  if (!res.ok) return { error: data.message || "Could not verify order." };

  const paid = data.order_status === "PAID";
  if (!paid) return { error: `Payment not completed (status: ${data.order_status}).` };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not logged in." };

  const { error } = await supabase
    .from("orders")
    .update({ status: "paid", notes: `Cashfree ${cashfreeOrderId} paid` })
    .eq("id", dbOrderId)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  // Deduct stock
  await deductOrderStock(dbOrderId).catch((e) => console.error("[inventory]", e));

  // Notify parent
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, phone")
    .eq("id", user.id)
    .maybeSingle();

  const { data: items } = await supabase
    .from("order_items")
    .select("product_name, size, qty")
    .eq("order_id", dbOrderId);

  const itemLines = items?.map((i) => `${i.product_name}${i.size ? ` (${i.size})` : ""} × ${i.qty}`) || [];
  const total = data.order_amount || 0;

  notify({
    toEmail: user.email,
    toPhone: profile?.phone,
    subject: "Order confirmed — Gowri Uniforms",
    text: orderConfirmationText({
      name: profile?.full_name,
      orderId: dbOrderId,
      total,
      items: itemLines,
    }),
  }).catch((e) => console.error("[notify]", e));

  return { ok: true };
}
