import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ChildForm } from "./ChildForm";
import { archiveChild } from "@/app/actions/children";

export const metadata = { title: "Children" };

export default async function ChildrenPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/account/children");

  const { data: children } = await supabase
    .from("children")
    .select("*")
    .eq("user_id", user.id)
    .eq("archived", false)
    .order("name");

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <p className="text-sm text-slate-500">
        <Link href="/account" className="hover:text-teal-700">Account</Link> / Children
      </p>
      <h1 className="mt-2 text-3xl font-bold text-slate-900">Children</h1>
      <p className="mt-1 text-slate-600">Add your children so we can suggest sizes and group orders.</p>

      <div className="mt-8 space-y-4">
        {children?.map((c) => (
          <div key={c.id} className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-semibold text-slate-900">{c.name}</p>
                <p className="text-sm text-slate-500">
                  {[c.class_name, c.section].filter(Boolean).join("-") || "Class not set"}
                  {c.school_name ? ` · ${c.school_name}` : ""}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  Shirt: {c.shirt_size || "—"} · Bottom: {c.bottom_size || "—"}
                  {c.chest_in ? ` · Chest ${c.chest_in}""` : ""}
                </p>
              </div>
              <form action={archiveChild.bind(null, c.id)}>
                <button type="submit" className="text-xs text-rose-600 hover:underline">Remove</button>
              </form>
            </div>
            <details className="mt-4">
              <summary className="cursor-pointer text-sm font-medium text-teal-700">Edit</summary>
              <div className="mt-3">
                <ChildForm child={c} />
              </div>
            </details>
          </div>
        ))}
        {!children?.length && <p className="text-sm text-slate-500">No children added yet.</p>}
      </div>

      <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold">Add a child</h2>
        <ChildForm />
      </div>
    </div>
  );
}
