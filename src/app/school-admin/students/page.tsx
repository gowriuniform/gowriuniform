import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CsvImportForm } from "./CsvImportForm";
import { SizeEditForm } from "./SizeEditForm";

export const metadata = { title: "Students · School admin" };

export default async function StudentsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/school-admin/students");

  const { data: profile } = await supabase
    .from("profiles")
    .select("school_id, role")
    .eq("id", user.id)
    .maybeSingle();
  if (!profile?.school_id) redirect("/school-admin");

  const { data: students } = await supabase
    .from("students")
    .select("id, admission_no, name, class_name, section, gender, shirt_size, bottom_size, parent_phone")
    .eq("school_id", profile.school_id)
    .eq("archived", false)
    .order("class_name")
    .order("name")
    .limit(200);

  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <p className="text-sm text-slate-500">
        <Link href="/school-admin" className="hover:text-teal-700">School admin</Link> / Students
      </p>
      <h1 className="mt-2 text-3xl font-bold text-slate-900">Students</h1>
      <p className="mt-1 text-slate-600">Import, update sizes, and share order links with parents.</p>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Import CSV</h2>
        <a href="/templates/students-import.csv" download className="mt-3 inline-block text-sm font-semibold text-teal-700 hover:underline">
          Download CSV template
        </a>
        <div className="mt-4"><CsvImportForm /></div>
      </div>

      <div className="mt-10">
        <h2 className="text-lg font-semibold text-slate-900">On file ({students?.length || 0})</h2>
        {!students?.length ? (
          <p className="mt-3 text-sm text-slate-500">No students yet.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {students.map((s) => (
              <div key={s.id} className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-slate-900">{s.name}</p>
                    <p className="text-sm text-slate-500">
                      {[s.class_name, s.section].filter(Boolean).join("-") || "Class not set"}
                      {s.admission_no ? ` · ${s.admission_no}` : ""}
                    </p>
                    <p className="text-sm text-slate-600">
                      Shirt: {s.shirt_size || "—"} · Bottom: {s.bottom_size || "—"}
                    </p>
                  </div>
                  <div className="text-right text-xs">
                    <p className="text-slate-500">Parent link</p>
                    <a
                      href={`${base}/order/${s.id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-teal-700 hover:underline"
                    >
                      Open / copy
                    </a>
                  </div>
                </div>
                <details className="mt-3">
                  <summary className="cursor-pointer text-sm font-medium text-teal-700">Update size</summary>
                  <SizeEditForm student={s} />
                </details>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
