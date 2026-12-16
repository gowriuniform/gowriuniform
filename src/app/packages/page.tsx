import Link from "next/link";
import { PACKAGES } from "@/lib/packages";
import { formatINR } from "@/lib/format";
import { AddPackageButton } from "./AddPackageButton";

export const metadata = { title: "School Packages" };

export default function PackagesPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-900">School Packages</h1>
      <p className="mt-1 text-slate-600">
        Prices update automatically from the products inside each kit, with a bundle discount.
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {PACKAGES.map((pkg) => (
          <article key={pkg.id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-lg font-semibold text-slate-900">{pkg.name}</h2>
              {pkg.cbse && (
                <span className="rounded-md bg-green-100 px-2 py-0.5 text-[10px] font-semibold text-green-800">CBSE</span>
              )}
            </div>
            <p className="mt-1 text-sm text-slate-600">{pkg.desc}</p>
            <p className="mt-2 text-xs font-medium uppercase tracking-wide text-slate-500">
              {pkg.grade === "all" ? "All grades" : `Grades ${pkg.grade}`} · {pkg.discountPercent}% off
            </p>
            <ul className="mt-3 space-y-1 text-sm text-slate-700">
              {pkg.items.map((item) => (
                <li key={item.id}>• {item.name} — {formatINR(item.price)}</li>
              ))}
              {pkg.extraItems.map((extra) => (
                <li key={extra}>• {extra}</li>
              ))}
            </ul>
            <div className="mt-auto flex items-end justify-between pt-5">
              <div>
                {pkg.savings > 0 && (
                  <span className="mr-2 text-sm text-slate-400 line-through">{formatINR(pkg.baseTotal)}</span>
                )}
                <span className="text-xl font-bold text-slate-900">{formatINR(pkg.price)}</span>
                {pkg.savings > 0 && (
                  <p className="text-xs text-emerald-700">Save {formatINR(pkg.savings)}</p>
                )}
              </div>
              <AddPackageButton pkg={pkg} />
            </div>
          </article>
        ))}
      </div>

      <p className="mt-10 text-center text-sm text-slate-500">
        Prefer individual items? <Link href="/shop" className="text-teal-700 hover:underline">Browse the shop</Link>
      </p>
    </div>
  );
}
