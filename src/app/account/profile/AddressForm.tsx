"use client";

import { useActionState } from "react";
import { addAddress, type FormState } from "@/app/actions/profile";

const initial: FormState = {};

export function AddressForm() {
  const [state, action, pending] = useActionState(addAddress, initial);

  return (
    <form action={action} className="mt-3 space-y-3">
      <input name="label" placeholder="Label (Home, Office)" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      <input name="line1" required placeholder="Address line 1" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      <input name="line2" placeholder="Address line 2" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      <div className="grid grid-cols-2 gap-3">
        <input name="city" required placeholder="City" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <input name="state" placeholder="State" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <input name="pin" required placeholder="PIN" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <input name="phone" placeholder="Phone" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="isDefault" /> Default address
      </label>
      {state.message && <p className="text-sm text-emerald-700">{state.message}</p>}
      {state.error && <p className="text-sm text-rose-700">{state.error}</p>}
      <button type="submit" disabled={pending} className="rounded-xl bg-teal-700 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60">
        {pending ? "Adding…" : "Add address"}
      </button>
    </form>
  );
}
