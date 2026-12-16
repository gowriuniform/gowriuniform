"use client";

import { useState } from "react";
import { createBulkOrder } from "@/app/actions/school";

export function BulkOrderForm({ classes }: { classes: string[] }) {
  const [result, setResult] = useState<any>(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(formData: FormData) {
    setLoading(true);
    setErr("");
    setResult(null);
    const res = await createBulkOrder(formData);
    setLoading(false);
    if (res.error) setErr(res.error);
    else setResult(res);
  }

  return (
    <form action={onSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700">Class</label>
        <select name="className" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
          <option value="">All classes</option>
          {classes.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700">Kit name</label>
        <input
          name="kitName"
          defaultValue="White shirt + Navy trouser"
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700">Unit price (₹)</label>
        <input
          name="unitPrice"
          type="number"
          defaultValue={850}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>
      {err && <p className="text-sm text-rose-700">{err}</p>}
      {result && (
        <p className="text-sm text-emerald-700">
          Order created: {result.qty} kits · ₹{result.total.toLocaleString("en-IN")} · ID {result.orderId.slice(0, 8)}…
        </p>
      )}
      <button
        type="submit"
        disabled={loading}
        className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
      >
        {loading ? "Creating…" : "Create bulk order"}
      </button>
    </form>
  );
}
