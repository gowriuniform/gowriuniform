import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/actions/auth";

export const metadata = { title: "School admin" };

export default async function SchoolAdminHome() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/school-admin");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role, school_id")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.school_id) {
    return (
      <div className="mx-auto max-w-lg px-4 py-12">
        <h1 className="text-2xl font-bold">School admin</h1>
        <p className="mt-3 text-slate-600">
          No school is linked to this account. Sign up again as <strong>School admin</strong>{" "}
          and enter your school name, or ask Gowri support to link a school.
        </p>
        <Link href="/account" className="mt-6 inline-block text-teal-700 hover:underline">
          Back to account
        </Link>
      </div>
    );
  }

  const { data: school } = await supabase
    .from("schools")
    .select("name, city, state, board")
    .eq("id", profile.school_id)
    .maybeSingle();

  const { count } = await supabase
    .from("students")
    .select("id", { count: "exact", head: true })
    .eq("school_id", profile.school_id)
    .eq("archived", false);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">School admin</h1>
          <p className="mt-1 text-slate-600">{school?.name || "Your school"}</p>
        </div>
        <form action={signOut}>
          <button type="submit" className="text-sm font-medium text-rose-700 hover:underline">
            Log out
          </button>
        </form>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Students on file</p>
          <p className="mt-1 text-3xl font-bold text-slate-900">{count ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Board</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{school?.board || "—"}</p>
          <p className="text-sm text-slate-500">
            {[school?.city, school?.state].filter(Boolean).join(", ") || "Address not set"}
          </p>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/school-admin/students" className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800">
          Students & CSV import
        </Link>
        <Link href="/school-admin/bulk-order" className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800">
          Bulk kit order
        </Link>
        <Link href="/account" className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50">
          My account
        </Link>
      </div>
    </div>
  );
}
