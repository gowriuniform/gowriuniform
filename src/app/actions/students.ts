"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";

export type ImportResult = {
  error?: string;
  inserted?: number;
  skipped?: number;
  message?: string;
};

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cell.trim());
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && next === "\n") i++;
      row.push(cell.trim());
      if (row.some((c) => c.length)) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  row.push(cell.trim());
  if (row.some((c) => c.length)) rows.push(row);
  return rows;
}

function normHeader(h: string) {
  return h.toLowerCase().replace(/[^a-z0-9]/g, "");
}

const HEADER_MAP: Record<string, string> = {
  admissionno: "admission_no",
  admissionnumber: "admission_no",
  name: "name",
  studentname: "name",
  class: "class_name",
  classname: "class_name",
  grade: "class_name",
  section: "section",
  gender: "gender",
  sex: "gender",
  dob: "dob",
  dateofbirth: "dob",
  chest: "chest_in",
  chestin: "chest_in",
  waist: "waist_in",
  waistin: "waist_in",
  height: "height_cm",
  heightcm: "height_cm",
  shirtsize: "shirt_size",
  bottomsize: "bottom_size",
  parentname: "parent_name",
  parentphone: "parent_phone",
  parentemail: "parent_email",
  homeaddress: "home_address",
  address: "home_address",
  city: "city",
  pin: "pin",
  pincode: "pin",
  house: "house",
};

function mapGender(v: string): string | null {
  const s = v.toLowerCase();
  if (["boy", "male", "m", "b"].includes(s)) return "boy";
  if (["girl", "female", "f", "g"].includes(s)) return "girl";
  if (["unisex", "other", "o"].includes(s)) return "other";
  return null;
}

export async function importStudentsCsv(
  _prev: ImportResult,
  formData: FormData
): Promise<ImportResult> {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Please choose a CSV file." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Please log in." };

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, school_id")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.school_id) {
    return { error: "No school linked to your account. Sign up as School admin first." };
  }
  if (!["school_admin", "school_staff", "gowri_admin"].includes(profile.role)) {
    return { error: "Only school staff can import students." };
  }

  const text = await file.text();
  const rows = parseCsv(text);
  if (rows.length < 2) return { error: "CSV needs a header row and at least one student." };

  const headers = rows[0].map(normHeader);
  const colIndex: Record<string, number> = {};
  headers.forEach((h, i) => {
    const key = HEADER_MAP[h];
    if (key) colIndex[key] = i;
  });

  if (colIndex.name === undefined) {
    return { error: "CSV must include a Name column." };
  }

  const toInsert: Record<string, unknown>[] = [];
  let skipped = 0;

  for (let r = 1; r < rows.length; r++) {
    const line = rows[r];
    const name = line[colIndex.name]?.trim();
    if (!name) {
      skipped++;
      continue;
    }
    const get = (k: string) =>
      colIndex[k] !== undefined ? line[colIndex[k]]?.trim() || null : null;

    const genderRaw = get("gender");
    const gender = genderRaw ? mapGender(genderRaw) : null;

    const num = (k: string) => {
      const v = get(k);
      if (!v) return null;
      const n = Number(v);
      return Number.isFinite(n) ? n : null;
    };

    toInsert.push({
      school_id: profile.school_id,
      admission_no: get("admission_no"),
      name,
      class_name: get("class_name"),
      section: get("section"),
      gender,
      dob: get("dob"),
      chest_in: num("chest_in"),
      waist_in: num("waist_in"),
      height_cm: num("height_cm"),
      shirt_size: get("shirt_size"),
      bottom_size: get("bottom_size"),
      parent_name: get("parent_name"),
      parent_phone: get("parent_phone"),
      parent_email: get("parent_email"),
      home_address: get("home_address"),
      city: get("city"),
      pin: get("pin"),
      house: get("house"),
    });
  }

  if (!toInsert.length) return { error: "No valid student rows found." };

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("students")
    .upsert(toInsert, {
      onConflict: "school_id,admission_no",
      ignoreDuplicates: false,
    })
    .select("id");

  if (error) {
    const { data: inserted, error: insErr } = await admin
      .from("students")
      .insert(toInsert)
      .select("id");
    if (insErr) return { error: insErr.message };
    revalidatePath("/school-admin/students");
    return {
      inserted: inserted?.length || toInsert.length,
      skipped,
      message: `Imported ${inserted?.length || toInsert.length} students.`,
    };
  }

  revalidatePath("/school-admin/students");
  return {
    inserted: data?.length || toInsert.length,
    skipped,
    message: `Imported ${data?.length || toInsert.length} students${skipped ? ` (${skipped} skipped)` : ""}.`,
  };
}
