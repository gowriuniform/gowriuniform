import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { PRODUCTS } from "@/lib/products";

export const metadata = { title: "Medical Workwear" };

const SECTIONS = [
  {
    id: "scrubs",
    title: "Scrubs",
    blurb: "Nursing, doctor, OT and jogger styles — by colour",
    cat: "scrubs",
  },
  {
    id: "coats",
    title: "Lab & doctor coats",
    blurb: "White coats, dental coats and student aprons — by colour",
    cat: "coats",
  },
] as const;

export default function MedicalPage() {
  const groups = SECTIONS.map((s) => ({
    ...s,
    items: PRODUCTS.filter((p) => p.cat === s.cat),
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-900">Medical Workwear</h1>
      <p className="mt-1 text-slate-600">
        Nursing scrubs, OT suits, doctor coats and lab coats — popular hospital styles for India.
      </p>

      <nav className="mt-6 flex flex-wrap gap-2">
        {groups.map((g) => (
          <Link
            key={g.id}
            href={`#${g.id}`}
            className="rounded-full bg-sky-50 px-4 py-1.5 text-sm font-semibold text-sky-800 hover:bg-sky-100"
          >
            {g.title} ({g.items.length})
          </Link>
        ))}
      </nav>

      {groups.map((g) => (
        <section key={g.id} id={g.id} className="mt-12 scroll-mt-24">
          <div className="mb-5 flex items-end justify-between gap-4 border-b border-slate-200 pb-3">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">{g.title}</h2>
              <p className="text-sm text-slate-500">{g.blurb}</p>
            </div>
            <span className="text-sm text-slate-400">{g.items.length} styles</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {g.items.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
