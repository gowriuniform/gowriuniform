import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ProfileForm } from "./ProfileForm";
import { AddressForm } from "./AddressForm";
import { deleteAddress } from "@/app/actions/profile";

export const metadata = { title: "Profile" };

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/account/profile");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, phone, preferred_delivery")
    .eq("id", user.id)
    .maybeSingle();

  const { data: addresses } = await supabase
    .from("addresses")
    .select("*")
    .eq("user_id", user.id)
    .order("is_default", { ascending: false });

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <p className="text-sm text-slate-500">
        <Link href="/account" className="hover:text-teal-700">Account</Link> / Profile
      </p>
      <h1 className="mt-2 text-3xl font-bold text-slate-900">Profile & addresses</h1>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold">Your details</h2>
        <ProfileForm
          defaultName={profile?.full_name || ""}
          defaultPhone={profile?.phone || ""}
          defaultDelivery={profile?.preferred_delivery || "home"}
        />
      </div>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold">Addresses</h2>
        <div className="mt-4 space-y-3">
          {addresses?.map((a) => (
            <div key={a.id} className="flex items-start justify-between rounded-xl border border-slate-100 p-3 text-sm">
              <div>
                <p className="font-medium">{a.label || "Address"}{a.is_default ? " (default)" : ""}</p>
                <p className="text-slate-600">{a.line1}{a.line2 ? `, ${a.line2}` : ""}</p>
                <p className="text-slate-600">{a.city}{a.state ? `, ${a.state}` : ""} – {a.pin}</p>
              </div>
              <form action={deleteAddress.bind(null, a.id)}>
                <button type="submit" className="text-xs text-rose-600 hover:underline">Remove</button>
              </form>
            </div>
          ))}
          {!addresses?.length && <p className="text-sm text-slate-500">No addresses yet.</p>}
        </div>
        <div className="mt-6">
          <h3 className="text-sm font-semibold text-slate-700">Add address</h3>
          <AddressForm />
        </div>
      </div>
    </div>
  );
}
