import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { PRODUCTS } from "@/lib/products";

export default function HomePage() {
  const popular = PRODUCTS.filter(
    (p) => p.tags?.includes("kit") || p.tags?.includes("new") || p.tags?.includes("sale")
  ).slice(0, 8);

  return (
    <div>
      {/* Colorful top bar */}
      <div className="bg-sky-700 py-2 text-center text-xs font-medium text-white sm:text-sm">
        For school days & caring hands. Made for India.
      </div>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-sky-50 via-amber-50 to-orange-50">
        <div className="pointer-events-none absolute -left-16 top-10 h-40 w-40 rounded-full bg-sky-200/60 blur-2xl" />
        <div className="pointer-events-none absolute -right-10 bottom-0 h-48 w-48 rounded-full bg-orange-200/50 blur-2xl" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:py-20 lg:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-orange-500">
              Made for India’s everyday
            </p>
            <h1 className="mt-3 text-4xl font-bold leading-tight text-slate-900 sm:text-5xl">
              Gowri Uniforms
            </h1>
            <p className="mt-4 text-xl font-medium text-slate-800">
              A better fit for every school day.
            </p>
            <p className="mt-3 max-w-md text-slate-600">
              Familiar styles. Comfortable fabrics. The freedom to buy beyond the school shop.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/shop"
                className="rounded-full bg-orange-500 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-orange-600"
              >
                Shop school uniforms →
              </Link>
              <Link
                href="/schools"
                className="rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 hover:bg-sky-50"
              >
                Find your school
              </Link>
            </div>
            <p className="mt-5 flex items-center gap-2 text-sm text-emerald-700">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-xs">✓</span>
              Grades 3–12 · Indian chest-based sizes
            </p>
          </div>

          {/* Soft visual placeholder */}
          <div className="relative flex aspect-[4/3] items-center justify-center rounded-3xl bg-white/70 p-6 shadow-sm ring-1 ring-orange-100">
            <div className="grid grid-cols-2 gap-4 text-center text-5xl">
              <div className="rounded-2xl bg-sky-100 p-6">👕</div>
              <div className="rounded-2xl bg-amber-100 p-6">🧥</div>
              <div className="rounded-2xl bg-orange-100 p-6">👖</div>
              <div className="rounded-2xl bg-emerald-100 p-6">👗</div>
            </div>
            <span className="absolute -right-2 top-6 rotate-6 rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-slate-900 shadow">
              Grades 3–12
            </span>
          </div>
        </div>
      </section>

      {/* Feature strip */}
      <section className="border-y border-orange-100 bg-white">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:grid-cols-3">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-100 text-lg">📏</span>
            <div>
              <p className="font-semibold text-slate-900">Indian sizing</p>
              <p className="text-sm text-slate-500">A size for every growing child</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-lg">🚚</span>
            <div>
              <p className="font-semibold text-slate-900">Across India</p>
              <p className="text-sm text-slate-500">Cash on delivery available</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-lg">🛡️</span>
            <div>
              <p className="font-semibold text-slate-900">Buy with confidence</p>
              <p className="text-sm text-slate-500">Styles you know, comfort they love</p>
            </div>
          </div>
        </div>
      </section>

      {/* Popular */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Popular right now</h2>
            <p className="text-sm text-slate-500">Kits, new arrivals and regional favourites</p>
          </div>
          <Link href="/shop" className="text-sm font-semibold text-orange-600 hover:underline">
            View all
          </Link>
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
