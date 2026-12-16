"use client";

import { useActionState } from "react";
import { updateProfile, type FormState } from "@/app/actions/profile";

const initial: FormState = {};

export function ProfileForm({
  defaultName,
  defaultPhone,
  defaultDelivery,
}: {
  defaultName: string;
  defaultPhone: string;
  defaultDelivery: string;
}) {
  const [state, action, pending] = useActionState(updateProfile, initial);

  return (
    <form action={action} className="mt-4 space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700">Full name</label>
        <input name="fullName" defaultValue={defaultName} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700">Phone</label>
        <input name="phone" defaultValue={defaultPhone} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700">Preferred delivery</label>
        <select name="preferredDelivery" defaultValue={defaultDelivery} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
          <option value="home">Home</option>
          <option value="school">School</option>
        </select>
      </div>
      {state.message && <p className="text-sm text-emerald-700">{state.message}</p>}
      {state.error && <p className="text-sm text-rose-700">{state.error}</p>}
      <button type="submit" disabled={pending} className="rounded-xl bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60">
        {pending ? "Saving…" : "Save"}
      </button>
    </form>
  );
}
