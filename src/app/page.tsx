import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { PRODUCTS } from "@/lib/products";

export default function HomePage() {
  const popular = PRODUCTS.filter(
    (p) => p.tags?.includes("kit") || p.tags?.includes("new") || p.tags?.includes("sale")
  ).slice(0, 8);

  return (
    <div>
      <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-teal-900 text-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
          <p className="text-sm font-semibold uppercase tracking-wider text-teal-200">
            For Indian schools & hospitals
          </p>
          <h1 className="mt-3 max-w-2xl text-3xl font-bold leading-tight sm:text-5xl">
            Uniforms, kits & workwear — easy sizes, regional styles
          </h1>
          <p className="mt-4 max-w-xl text-slate-300">
            Grades 3–12 school essentials plus nursing scrubs and doctor coats. Chest-based
            Indian sizing, CBSE-friendly kits, and school finder.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/shop" className="rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 hover:bg-teal-50">
              Shop school items
            </Link>
            <Link href="/schools" className="rounded-xl border border-white/30 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10">
              Find your school
            </Link>
            <Link href="/medical" className="rounded-xl border border-white/30 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10">
              Medical workwear
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Popular right now</h2>
            <p className="text-sm text-slate-500">Kits, new arrivals and regional favourites</p>
          </div>
          <Link href="/shop" className="text-sm font-semibold text-teal-700 hover:underline">View all</Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {popular.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
