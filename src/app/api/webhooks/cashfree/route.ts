import { NextResponse } from "next/server";
import crypto from "crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { notify, orderConfirmationText } from "@/lib/notifications";

export const runtime = "nodejs";

function verifySignature(rawBody: string, signature: string | null, timestamp: string | null) {
  const secret = process.env.CASHFREE_SECRET_KEY;
  if (!secret || !signature || !timestamp) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(timestamp + rawBody)
    .digest("base64");
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-webhook-signature");
  const timestamp = req.headers.get("x-webhook-timestamp");

  if (!verifySignature(rawBody, signature, timestamp)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let payload: any;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Bad JSON" }, { status: 400 });
  }

  const data = payload.data || payload;
  const orderStatus = data.order?.order_status || data.order_status;
  const cashfreeOrderId = data.order?.order_id || data.order_id;

  if (!cashfreeOrderId) {
    return NextResponse.json({ ok: true, skipped: "no order id" });
  }

  if (orderStatus !== "PAID") {
    return NextResponse.json({ ok: true, skipped: orderStatus });
  }

  const supabase = createAdminClient();

  // Find order by notes containing the Cashfree order id
  const { data: order } = await supabase
    .from("orders")
    .select("id, status, user_id, total_inr")
    .ilike("notes", `%${cashfreeOrderId}%`)
    .maybeSingle();

  if (!order) {
    console.warn("[webhook] order not found", cashfreeOrderId);
    return NextResponse.json({ ok: true, skipped: "order not found" });
  }

  if (order.status === "paid") {
    return NextResponse.json({ ok: true, skipped: "already paid" });
  }

  await supabase
    .from("orders")
    .update({ status: "paid", notes: `Cashfree ${cashfreeOrderId} paid (webhook)` })
    .eq("id", order.id);

  // Deduct stock
  const { data: items } = await supabase
    .from("order_items")
    .select("product_id, product_name, size, qty")
    .eq("order_id", order.id);

  for (const item of items || []) {
    await supabase.rpc("deduct_stock", {
      p_product_id: item.product_id,
      p_size: item.size || "",
      p_qty: item.qty,
      p_order_id: order.id,
    }).catch((e: unknown) => console.error("[webhook] deduct", e));
  }

  // Low-stock check & notify admin
  const adminEmail = process.env.ADMIN_ALERT_EMAIL;
  const adminPhone = process.env.ADMIN_ALERT_PHONE;
  if (adminEmail || adminPhone) {
    const { data: low } = await supabase
      .from("inventory")
      .select("product_id, size, quantity, low_stock_threshold")
      .lt("quantity", "low_stock_threshold");

    if (low && low.length) {
      const lines = low.map((r: any) => `${r.product_id}${r.size ? ` (${r.size})` : ""} — ${r.quantity} left`).join("\n");
      await notify({
        toEmail: adminEmail,
        toPhone: adminPhone,
        subject: "Low stock alert — Gowri Uniforms",
        text: `Low stock after order ${order.id.slice(0, 8)}:\n\n${lines}\n\nPlease restock.`,
      }).catch((e) => console.error("[webhook] low-stock notify", e));
    }
  }

  // Notify customer
  if (order.user_id) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name, phone")
      .eq("id", order.user_id)
      .maybeSingle();

    const { data: userData } = await supabase.auth.admin.getUserById(order.user_id);
    const email = userData?.user?.email;

    const itemLines = (items || []).map((i: any) => `${i.product_name}${i.size ? ` (${i.size})` : ""} × ${i.qty}`);

    await notify({
      toEmail: email,
      toPhone: profile?.phone,
      subject: "Order confirmed — Gowri Uniforms",
      text: orderConfirmationText({
        name: profile?.full_name,
        orderId: order.id,
        total: order.total_inr,
        items: itemLines,
      }),
    }).catch((e) => console.error("[webhook] customer notify", e));
  }

  return NextResponse.json({ ok: true });
}
