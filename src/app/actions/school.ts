"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { notify } from "@/lib/notifications";

export async function updateStudentSize(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not logged in." };

  const id = String(formData.get("id") || "");
  const shirt = String(formData.get("shirtSize") || "").trim() || null;
  const bottom = String(formData.get("bottomSize") || "").trim() || null;
  if (!id) return { error: "Missing student." };

  const { data: profile } = await supabase
    .from("profiles")
    .select("school_id, role")
    .eq("id", user.id)
    .maybeSingle();
  if (!profile?.school_id) return { error: "No school." };

  const { error } = await supabase
    .from("students")
    .update({ shirt_size: shirt, bottom_size: bottom, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("school_id", profile.school_id);

  if (error) return { error: error.message };
  revalidatePath("/school-admin/students");
  return { ok: true };
}

export async function createBulkOrder(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not logged in." };

  const className = String(formData.get("className") || "").trim();
  const kitName = String(formData.get("kitName") || "White shirt + Navy trouser").trim();
  const unitPrice = Number(formData.get("unitPrice") || 0);

  const { data: profile } = await supabase
    .from("profiles")
    .select("school_id, full_name, phone")
    .eq("id", user.id)
    .maybeSingle();
  if (!profile?.school_id) return { error: "No school." };

  let query = supabase
    .from("students")
    .select("id, name, shirt_size, bottom_size, class_name, section")
    .eq("school_id", profile.school_id)
    .eq("archived", false);
  if (className) query = query.eq("class_name", className);

  const { data: students } = await query;
  if (!students?.length) return { error: "No students found for this class." };

  const groups: Record<string, { size: string; qty: number; students: string[] }> = {};
  for (const s of students) {
    const size = s.shirt_size || s.bottom_size || "Unset";
    if (!groups[size]) groups[size] = { size, qty: 0, students: [] };
    groups[size].qty++;
    groups[size].students.push(s.name);
  }

  const totalQty = students.length;
  const totalInr = Math.round(totalQty * unitPrice);

  const { data: order, error: orderErr } = await supabase
    .from("orders")
    .insert({
      user_id: user.id,
      school_id: profile.school_id,
      status: "pending",
      total_inr: totalInr,
      notes: `Bulk kit: ${kitName} for class ${className || "all"}`,
    })
    .select("id")
    .single();

  if (orderErr || !order) return { error: orderErr?.message || "Could not create order." };

  const items = Object.values(groups).map((g) => ({
    order_id: order.id,
    product_id: "bulk-kit",
    product_name: `${kitName} — ${g.size}`,
    size: g.size,
    qty: g.qty,
    unit_price_inr: unitPrice,
  }));

  await supabase.from("order_items").insert(items);

  notify({
    toEmail: user.email,
    toPhone: profile.phone,
    subject: "Bulk order created — Gowri Uniforms",
    text: `Hi ${profile.full_name || "there"},\n\nA bulk order has been created.\nKit: ${kitName}\nClass: ${className || "All"}\nStudents: ${totalQty}\nTotal: ₹${totalInr.toLocaleString("en-IN")}\nOrder ID: ${order.id.slice(0, 8)}\n\n— Gowri Uniforms`,
  }).catch((e) => console.error("[notify]", e));

  revalidatePath("/school-admin/bulk-order");
  return { ok: true, orderId: order.id, total: totalInr, qty: totalQty };
}
