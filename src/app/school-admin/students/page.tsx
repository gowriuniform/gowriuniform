import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CsvImportForm } from "./CsvImportForm";

export const metadata = { title: "Students · School admin" };

export default async function StudentsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/school-admin/students");

  const { data: profile } = await supabase
    .from("profiles")
    .select("school_id, role")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.school_id) redirect("/school-admin");

  const { data: students } = await supabase
    .from("students")
    .select(
      "id, admission_no, name, class_name, section, gender, shirt_size, bottom_size, parent_phone"
    )
    .eq("school_id", profile.school_id)
    .eq("archived", false)
    .order("class_name")
    .order("name")
    .limit(200);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <p className="text-sm text-slate-500">
        <Link href="/school-admin" className="hover:text-teal-700">
          School admin
        </Link>{" "}
        / Students
      </p>
      <h1 className="mt-2 text-3xl font-bold text-slate-900">Students</h1>
      <p className="mt-1 text-slate-600">
        Import from Excel/CSV, then build kit orders by class and size.
      </p>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Import CSV</h2>
        <p className="mt-1 text-sm text-slate-600">
          Download the template, fill student rows, upload. Matching AdmissionNo updates existing records.
        </p>
        <a
          href="/templates/students-import.csv"
          download
          className="mt-3 inline-block text-sm font-semibold text-teal-700 hover:underline"
        >
          Download CSV template
        </a>
        <div className="mt-4">
          <CsvImportForm />
        </div>
      </div>

      <div className="mt-10">
        <h2 className="text-lg font-semibold text-slate-900">
          On file ({students?.length || 0}
          {students && students.length >= 200 ? "+" : ""})
        </h2>
        {!students?.length ? (
          <p className="mt-3 text-sm text-slate-500">No students yet. Import a CSV to start.</p>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-100 text-slate-700">
                <tr>
                  <th className="px-3 py-2 font-semibold">Adm. no</th>
                  <th className="px-3 py-2 font-semibold">Name</th>
                  <th className="px-3 py-2 font-semibold">Class</th>
                  <th className="px-3 py-2 font-semibold">Gender</th>
                  <th className="px-3 py-2 font-semibold">Sizes</th>
                  <th className="px-3 py-2 font-semibold">Parent phone</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s.id} className="border-t border-slate-100">
                    <td className="px-3 py-2 text-slate-500">{s.admission_no || "—"}</td>
                    <td className="px-3 py-2 font-medium">{s.name}</td>
                    <td className="px-3 py-2">
                      {[s.class_name, s.section].filter(Boolean).join("-") || "—"}
                    </td>
                    <td className="px-3 py-2 capitalize">{s.gender || "—"}</td>
                    <td className="px-3 py-2 text-slate-600">
                      {[s.shirt_size, s.bottom_size].filter(Boolean).join(" / ") || "—"}
                    </td>
                    <td className="px-3 py-2 text-slate-600">{s.parent_phone || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
