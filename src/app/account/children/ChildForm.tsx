"use client";

import { useActionState } from "react";
import { addChild, updateChild, type FormState } from "@/app/actions/children";

const initial: FormState = {};

export function ChildForm({ child }: { child?: any }) {
  const action = child ? updateChild : addChild;
  const [state, formAction, pending] = useActionState(action, initial);

  return (
    <form action={formAction} className="mt-4 space-y-3">
      {child && <input type="hidden" name="id" value={child.id} />}
      <div className="grid gap-3 sm:grid-cols-2">
        <input name="name" required defaultValue={child?.name || ""} placeholder="Name" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <select name="gender" defaultValue={child?.gender || ""} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
          <option value="">Gender</option>
          <option value="boy">Boy</option>
          <option value="girl">Girl</option>
          <option value="other">Other</option>
        </select>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <input name="className" defaultValue={child?.class_name || ""} placeholder="Class" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <input name="section" defaultValue={child?.section || ""} placeholder="Section" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <input name="schoolName" defaultValue={child?.school_name || ""} placeholder="School" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <input name="chestIn" type="number" step="0.5" defaultValue={child?.chest_in || ""} placeholder="Chest (in)" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <input name="waistIn" type="number" step="0.5" defaultValue={child?.waist_in || ""} placeholder="Waist (in)" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <input name="heightCm" type="number" defaultValue={child?.height_cm || ""} placeholder="Height (cm)" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <input name="shirtSize" defaultValue={child?.shirt_size || ""} placeholder="Shirt size" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <input name="bottomSize" defaultValue={child?.bottom_size || ""} placeholder="Bottom size" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      </div>
      {state.message && <p className="text-sm text-emerald-700">{state.message}</p>}
      {state.error && <p className="text-sm text-rose-700">{state.error}</p>}
      <button type="submit" disabled={pending} className="rounded-xl bg-teal-700 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60">
        {pending ? "Saving…" : child ? "Update" : "Add child"}
      </button>
    </form>
  );
}
