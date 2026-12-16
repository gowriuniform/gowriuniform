import Link from "next/link";
import { notFound } from "next/navigation";
import { findBySlug, PRODUCTS, productSlug } from "@/lib/products";
import { formatINR, REGION_LABEL } from "@/lib/format";
import { SCHOOL_SIZE_CHART, MED_SIZE_CHART } from "@/lib/size";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: productSlug(p) }));
}

export async function generateMetadata({ params }: { params: Params }) {
  const { slug } = await params;
  const p = findBySlug(slug);
  if (!p) return { title: "Product" };
  return { title: p.name, description: p.desc };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params;
  const product = findBySlug(slug);
  if (!product) notFound();

  const needsSize = ["uniforms", "scrubs", "coats"].includes(product.cat);
  const sizes =
    product.cat === "uniforms"
      ? SCHOOL_SIZE_CHART.map((r) => r.size)
      : MED_SIZE_CHART.map((r) => r.size);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="mb-4 text-sm text-slate-500">
        <Link href="/shop" className="hover:text-teal-700">Shop</Link> / {product.cat}
      </p>
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="flex aspect-square items-center justify-center rounded-3xl bg-gradient-to-br from-slate-100 to-slate-200 text-7xl">
          {product.cat === "bags" ? "🎒" : product.cat === "scrubs" || product.cat === "coats" ? "🩺" : "👕"}
        </div>
        <div>
          <div className="mb-3 flex flex-wrap gap-2">
            {product.cbse && (
              <span className="rounded-md bg-green-100 px-2 py-1 text-xs font-semibold text-green-800">Fits most CBSE private schools</span>
            )}
            {(product.regions || []).map((r) => (
              <span key={r} className="rounded-md bg-sky-100 px-2 py-1 text-xs font-semibold text-sky-800">{REGION_LABEL[r] || r}</span>
            ))}
          </div>
          <h1 className="text-3xl font-bold text-slate-900">{product.name}</h1>
          <p className="mt-2 text-slate-600">{product.desc}</p>
          <div className="mt-6">
            {product.mrp > product.price && (
              <span className="mr-2 text-lg text-slate-400 line-through">{formatINR(product.mrp)}</span>
            )}
            <span className="text-3xl font-bold text-slate-900">{formatINR(product.price)}</span>
          </div>
          {needsSize && (
            <div className="mt-6">
              <p className="mb-2 text-sm font-semibold text-slate-800">Size</p>
              <div className="flex flex-wrap gap-2">
                {sizes.map((s) => (
                  <span key={s} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700">{s}</span>
                ))}
              </div>
              <p className="mt-2 text-xs text-slate-500">
                <Link href="/size-guide" className="font-medium text-teal-700 hover:underline">Open size guide</Link>
              </p>
            </div>
          )}
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/cart" className="rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-teal-800">Add to cart (demo)</Link>
            <Link href="/size-guide" className="rounded-xl border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50">Size guide</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
