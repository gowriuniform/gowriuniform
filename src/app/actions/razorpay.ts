"use server";

import crypto from "crypto";
import { createClient } from "@/lib/supabase/server";

export type CheckoutItem = {
  productId: string;
  name: string;
  price: number;
  size?: string;
  qty: number;
  childId?: string;
};

export async function createRazorpayOrder(items: CheckoutItem[], shippingAddress?: string) {
  const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    return { error: "Razorpay keys not configured." };
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Please log in to checkout." };

  if (!items.length) return { error: "Cart is empty." };

  const totalInr = items.reduce((s, i) => s + i.price * i.qty, 0);
  const amountPaise = Math.round(totalInr * 100);

  // Create order in Supabase first (pending)
  const { data: order, error: orderErr } = await supabase
    .from("orders")
    .insert({
      user_id: user.id,
      status: "pending",
      total_inr: totalInr,
      shipping_address: shippingAddress || null,
      notes: "Awaiting payment",
    })
    .select("id")
    .single();

  if (orderErr || !order) return { error: orderErr?.message || "Could not create order." };

  // Insert line items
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

  // Create Razorpay order
  const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
  const rzRes = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: "INR",
      receipt: order.id.slice(0, 40),
      notes: { gowri_order_id: order.id },
    }),
  });

  const rzOrder = await rzRes.json();
  if (!rzRes.ok) {
    return { error: rzOrder.error?.description || "Razorpay order failed." };
  }

  return {
    razorpayOrderId: rzOrder.id,
    amount: amountPaise,
    currency: "INR",
    keyId,
    orderId: order.id,
    prefill: { email: user.email },
  };
}

export async function verifyRazorpayPayment(payload: {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
  orderId: string;
}) {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return { error: "Server misconfigured." };

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${payload.razorpay_order_id}|${payload.razorpay_payment_id}`)
    .digest("hex");

  if (expected !== payload.razorpay_signature) {
    return { error: "Payment verification failed." };
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not logged in." };

  const { error } = await supabase
    .from("orders")
    .update({
      status: "paid",
      notes: `Razorpay payment ${payload.razorpay_payment_id}`,
    })
    .eq("id", payload.orderId)
    .eq("user_id", user.id);

  if (error) return { error: error.message };
  return { ok: true };
}
