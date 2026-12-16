import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/actions/auth";

export const metadata = { title: "My account" };

export default async function AccountPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/account");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role, school_id, phone")
    .eq("id", user.id)
    .maybeSingle();

  const isSchool =
    profile?.role === "school_admin" || profile?.role === "school_staff";

  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <h1 className="text-3xl font-bold text-slate-900">My account</h1>
      <p className="mt-1 text-slate-600">Parent profile and orders</p>

      <div className="mt-8 space-y-3 rounded-2xl border border-slate-200 bg-white p-6">
        <p className="text-sm text-slate-500">Signed in as</p>
        <p className="font-semibold text-slate-900">{user.email}</p>
        {profile?.full_name && (
          <p className="text-sm text-slate-700">{profile.full_name}</p>
        )}
        <p className="text-xs uppercase tracking-wide text-slate-500">
          Role: {profile?.role || "parent"}
        </p>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/shop"
          className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
        >
          Continue shopping
        </Link>
        {isSchool && (
          <Link
            href="/school-admin"
            className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            School admin
          </Link>
        )}
        <form action={signOut}>
          <button
            type="submit"
            className="rounded-xl border border-rose-200 px-5 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-50"
          >
            Log out
          </button>
        </form>
      </div>
    </div>
  );
}
