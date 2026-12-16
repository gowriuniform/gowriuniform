"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export type AuthState = { error?: string; ok?: boolean };

export async function signUp(
  _prev: AuthState,
  formData: FormData
): Promise<AuthState> {
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");
  const fullName = String(formData.get("fullName") || "").trim();
  const role = String(formData.get("role") || "parent") as
    | "parent"
    | "school_admin";
  const schoolName = String(formData.get("schoolName") || "").trim();

  if (!email || !password || password.length < 6) {
    return { error: "Email and password (min 6 characters) are required." };
  }
  if (role === "school_admin" && !schoolName) {
    return { error: "School name is required for school accounts." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName, role } },
  });

  if (error) return { error: error.message };
  if (!data.user) return { error: "Signup failed. Try again." };

  try {
    const admin = createAdminClient();
    let schoolId: string | null = null;

    if (role === "school_admin") {
      const { data: school, error: schoolErr } = await admin
        .from("schools")
        .insert({
          name: schoolName,
          contact_email: email,
          contact_name: fullName || null,
        })
        .select("id")
        .single();
      if (schoolErr) return { error: schoolErr.message };
      schoolId = school.id;
    }

    const { error: profileErr } = await admin.from("profiles").upsert({
      id: data.user.id,
      full_name: fullName || null,
      role: role === "school_admin" ? "school_admin" : "parent",
      school_id: schoolId,
    });
    if (profileErr) return { error: profileErr.message };
  } catch (e) {
    return {
      error:
        e instanceof Error
          ? e.message
          : "Account created but profile setup failed. Check server env keys.",
    };
  }

  redirect(role === "school_admin" ? "/school-admin" : "/account");
}

export async function signIn(
  _prev: AuthState,
  formData: FormData
): Promise<AuthState> {
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");
  const next = String(formData.get("next") || "");

  if (!email || !password) return { error: "Email and password are required." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: error.message };

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", (await supabase.auth.getUser()).data.user?.id || "")
    .maybeSingle();

  if (next) redirect(next);
  if (profile?.role === "school_admin" || profile?.role === "school_staff") {
    redirect("/school-admin");
  }
  redirect("/account");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
