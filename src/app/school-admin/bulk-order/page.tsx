import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { BulkOrderForm } from "./BulkOrderForm";

export const metadata = { title: "Bulk order · School admin" };

export default async function BulkOrderPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/school-admin/bulk-order");

  const { data: profile } = await supabase
    .from("profiles")
    .select("school_id")
    .eq("id", user.id)
    .maybeSingle();
  if (!profile?.school_id) redirect("/school-admin");

  const { data: classes } = await supabase
    .from("students")
    .select("class_name")
    .eq("school_id", profile.school_id)
    .eq("archived", false);

  const uniqueClasses = Array.from(new Set(classes?.map((c) => c.class_name).filter(Boolean) as string[])).sort();

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <p className="text-sm text-slate-500">
        <Link href="/school-admin" className="hover:text-teal-700">School admin</Link> / Bulk order
      </p>
      <h1 className="mt-2 text-3xl font-bold text-slate-900">Bulk kit order</h1>
      <p className="mt-1 text-slate-600">Order kits by class. Students are grouped by size automatically.</p>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
        <BulkOrderForm classes={uniqueClasses} />
      </div>
    </div>
  );
}
