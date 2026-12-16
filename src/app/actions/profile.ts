"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export type FormState = { error?: string; ok?: boolean; message?: string };

export async function updateProfile(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Please log in." };

  const full_name = String(formData.get("fullName") || "").trim() || null;
  const phone = String(formData.get("phone") || "").trim() || null;
  const preferred_delivery = String(formData.get("preferredDelivery") || "home");

  const { error } = await supabase
    .from("profiles")
    .update({ full_name, phone, preferred_delivery, updated_at: new Date().toISOString() })
    .eq("id", user.id);

  if (error) return { error: error.message };
  revalidatePath("/account");
  revalidatePath("/account/profile");
  return { ok: true, message: "Profile updated." };
}

export async function addAddress(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Please log in." };

  const line1 = String(formData.get("line1") || "").trim();
  const city = String(formData.get("city") || "").trim();
  const pin = String(formData.get("pin") || "").trim();
  if (!line1 || !city || !pin) return { error: "Address line, city and PIN are required." };

  const { error } = await supabase.from("addresses").insert({
    user_id: user.id,
    label: String(formData.get("label") || "").trim() || null,
    line1,
    line2: String(formData.get("line2") || "").trim() || null,
    city,
    state: String(formData.get("state") || "").trim() || null,
    pin,
    phone: String(formData.get("phone") || "").trim() || null,
    is_default: formData.get("isDefault") === "on",
  });

  if (error) return { error: error.message };
  revalidatePath("/account/profile");
  return { ok: true, message: "Address added." };
}

export async function deleteAddress(id: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  await supabase.from("addresses").delete().eq("id", id).eq("user_id", user.id);
  revalidatePath("/account/profile");
}
