"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { FormState } from "./profile";

export async function addChild(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Please log in." };

  const name = String(formData.get("name") || "").trim();
  if (!name) return { error: "Child name is required." };

  const num = (k: string) => {
    const v = String(formData.get(k) || "").trim();
    if (!v) return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  };

  const { error } = await supabase.from("children").insert({
    user_id: user.id,
    name,
    gender: String(formData.get("gender") || "") || null,
    class_name: String(formData.get("className") || "").trim() || null,
    section: String(formData.get("section") || "").trim() || null,
    school_name: String(formData.get("schoolName") || "").trim() || null,
    chest_in: num("chestIn"),
    waist_in: num("waistIn"),
    height_cm: num("heightCm"),
    shirt_size: String(formData.get("shirtSize") || "").trim() || null,
    bottom_size: String(formData.get("bottomSize") || "").trim() || null,
  });

  if (error) return { error: error.message };
  revalidatePath("/account/children");
  return { ok: true, message: "Child added." };
}

export async function updateChild(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Please log in." };

  const id = String(formData.get("id") || "");
  const name = String(formData.get("name") || "").trim();
  if (!id || !name) return { error: "Missing child data." };

  const num = (k: string) => {
    const v = String(formData.get(k) || "").trim();
    if (!v) return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  };

  const { error } = await supabase
    .from("children")
    .update({
      name,
      gender: String(formData.get("gender") || "") || null,
      class_name: String(formData.get("className") || "").trim() || null,
      section: String(formData.get("section") || "").trim() || null,
      school_name: String(formData.get("schoolName") || "").trim() || null,
      chest_in: num("chestIn"),
      waist_in: num("waistIn"),
      height_cm: num("heightCm"),
      shirt_size: String(formData.get("shirtSize") || "").trim() || null,
      bottom_size: String(formData.get("bottomSize") || "").trim() || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  // Record size history if sizes changed
  const shirt = String(formData.get("shirtSize") || "").trim() || null;
  const bottom = String(formData.get("bottomSize") || "").trim() || null;
  if (shirt || bottom) {
    await supabase.from("size_history").insert({
      child_id: id,
      chest_in: num("chestIn"),
      waist_in: num("waistIn"),
      height_cm: num("heightCm"),
      shirt_size: shirt,
      bottom_size: bottom,
      source: "parent",
    });
  }

  revalidatePath("/account/children");
  return { ok: true, message: "Child updated." };
}

export async function archiveChild(id: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  await supabase.from("children").update({ archived: true }).eq("id", id).eq("user_id", user.id);
  revalidatePath("/account/children");
}
