import Link from "next/link";
import { SCHOOLS } from "@/lib/schools";
import { productById, productSlug } from "@/lib/products";

export const metadata = {
  title: "School finder",
  description: "Typical uniform styles and kits for CBSE, ICSE and state-board schools.",
};

export default function SchoolsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-900">Find your school</h1>
      <p className="mt-1 text-slate-600">Typical uniform patterns and ready kits</p>
      <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
        <strong>You are free to buy outside the school shop.</strong> CBSE and state rules protect parents from forced vendors.
      </div>
      <ul className="mt-8 space-y-4">
        {SCHOOLS.map((s) => {
          const needsWinter =
            /north|delhi|hills|himachal|uttarakhand|ncr|pan-india/i.test(s.region) ||
            /blazer|sweater|winter|bottle-green|maroon/i.test(s.style);
          return (
            <li key={s.name} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-lg font-semibold text-slate-900">{s.name}</h2>
                {s.region && <span className="text-xs font-medium text-sky-700">{s.region}</span>}
              </div>
              <p className="mt-1 text-sm text-slate-600">Typical uniform: {s.style}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {s.kits.map((id) => {
                  const p = productById(id);
                  return p ? (
                    <Link key={id} href={`/shop/${productSlug(p)}`} className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-800">
                      {p.name}
                    </Link>
                  ) : null;
                })}
              </div>
              {needsWinter && (
                <p className="mt-3 rounded-lg border border-orange-200 bg-orange-50 px-3 py-2 text-xs text-orange-900">
                  <strong>Winter tip:</strong> Add a sweater or blazer for North / hills / Delhi NCR.
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
