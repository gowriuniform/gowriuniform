"use client";

import { useState } from "react";
import { updateStudentSize } from "@/app/actions/school";

export function SizeEditForm({ student }: { student: any }) {
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  async function onSubmit(formData: FormData) {
    setMsg("");
    setErr("");
    const res = await updateStudentSize(formData);
    if (res.error) setErr(res.error);
    else setMsg("Size updated.");
  }

  return (
    <form action={onSubmit} className="mt-3 flex flex-wrap gap-3">
      <input type="hidden" name="id" value={student.id} />
      <input
        name="shirtSize"
        defaultValue={student.shirt_size || ""}
        placeholder="Shirt size"
        className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
      />
      <input
        name="bottomSize"
        defaultValue={student.bottom_size || ""}
        placeholder="Bottom size"
        className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
      />
      <button type="submit" className="rounded-lg bg-teal-700 px-4 py-1.5 text-sm font-semibold text-white hover:bg-teal-800">
        Save
      </button>
      {msg && <span className="text-sm text-emerald-700">{msg}</span>}
      {err && <span className="text-sm text-rose-700">{err}</span>}
    </form>
  );
}
