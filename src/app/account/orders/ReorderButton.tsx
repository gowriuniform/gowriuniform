"use client";

import { useActionState } from "react";
import { reorder, type FormState } from "@/app/actions/orders";

const initial: FormState = {};

export function ReorderButton({ orderId }: { orderId: string }) {
  const [state, action, pending] = useActionState(reorder, initial);

  return (
    <form action={action}>
      <input type="hidden" name="orderId" value={orderId} />
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg border border-slate-300 px-4 py-1.5 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-60"
      >
        {pending ? "Reordering…" : "Reorder"}
      </button>
      {state.message && <p className="mt-1 text-xs text-emerald-700">{state.message}</p>}
      {state.error && <p className="mt-1 text-xs text-rose-700">{state.error}</p>}
    </form>
  );
}
