import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/actions/auth";

export const metadata = { title: "My account" };

export default async function AccountPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/account");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role, phone")
    .eq("id", user.id)
    .maybeSingle();

  const { count: childCount } = await supabase
    .from("children")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("archived", false);

  const { count: orderCount } = await supabase
    .from("orders")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id);

  const isSchool = profile?.role === "school_admin" || profile?.role === "school_staff";

  const cards = [
    { href: "/account/profile", title: "Profile & addresses", desc: "Name, phone, delivery addresses" },
    { href: "/account/children", title: "Children", desc: `${childCount ?? 0} child${childCount === 1 ? "" : "ren"}` },
    { href: "/account/orders", title: "Orders", desc: `${orderCount ?? 0} order${orderCount === 1 ? "" : "s"}` },
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-bold text-slate-900">My account</h1>
      <p className="mt-1 text-slate-600">
        {profile?.full_name || user.email} · {profile?.role || "parent"}
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {cards.map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-teal-300 hover:shadow-sm"
          >
            <p className="font-semibold text-slate-900">{c.title}</p>
            <p className="mt-1 text-sm text-slate-500">{c.desc}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/shop" className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800">
          Continue shopping
        </Link>
        {isSchool && (
          <Link href="/school-admin" className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50">
            School admin
          </Link>
        )}
        <form action={signOut}>
          <button type="submit" className="rounded-xl border border-rose-200 px-5 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-50">
            Log out
          </button>
        </form>
      </div>
    </div>
  );
}
