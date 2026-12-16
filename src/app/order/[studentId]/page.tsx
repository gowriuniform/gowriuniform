import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ParentOrderForm } from "./ParentOrderForm";

type Params = Promise<{ studentId: string }>;

export default async function ParentOrderPage({ params }: { params: Params }) {
  const { studentId } = await params;
  const supabase = await createClient();

  const { data: student } = await supabase
    .from("students")
    .select("id, name, class_name, section, shirt_size, bottom_size, school_id, schools(name)")
    .eq("id", studentId)
    .maybeSingle();

  if (!student) notFound();

  const schoolName = (student.schools as any)?.name || "School";

  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <p className="text-sm text-slate-500">Order for your child</p>
      <h1 className="mt-2 text-3xl font-bold text-slate-900">{student.name}</h1>
      <p className="mt-1 text-slate-600">
        {schoolName} · {[student.class_name, student.section].filter(Boolean).join("-") || "Class"}
      </p>
      <p className="mt-4 text-sm text-slate-700">
        Recommended size: Shirt {student.shirt_size || "—"} · Bottom {student.bottom_size || "—"}
      </p>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
        <ParentOrderForm studentId={student.id} defaultSize={student.shirt_size || student.bottom_size || ""} />
      </div>

      <p className="mt-6 text-center text-sm text-slate-500">
        <Link href="/shop" className="text-teal-700 hover:underline">Browse full catalog</Link>
      </p>
    </div>
  );
}
