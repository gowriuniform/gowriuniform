import Link from "next/link";
import type { Product } from "@/lib/products";
import { productSlug } from "@/lib/products";
import { formatINR, REGION_LABEL } from "@/lib/format";

export function ProductCard({ product }: { product: Product }) {
  const href = `/shop/${productSlug(product)}`;
  const regionTags = (product.regions || []).slice(0, 2);

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <Link href={href} className="relative block aspect-[4/3] bg-gradient-to-br from-slate-100 to-slate-200">
        <div className="absolute inset-0 flex items-center justify-center text-4xl opacity-40">
          {product.cat === "bags" ? "🎒" : product.cat === "books" ? "📚" : product.cat === "calculators" ? "🔢" : product.cat === "scrubs" || product.cat === "coats" ? "🩺" : "👕"}
        </div>
        <div className="absolute left-2 top-2 flex max-w-[90%] flex-wrap gap-1">
          {product.tags?.includes("new") && (
            <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-800">New</span>
          )}
          {product.cbse && (
            <span className="rounded-md bg-green-100 px-2 py-0.5 text-[10px] font-semibold text-green-800">Fits most CBSE private schools</span>
          )}
          {regionTags.map((r) => (
            <span key={r} className="rounded-md bg-sky-100 px-2 py-0.5 text-[10px] font-semibold text-sky-800">{REGION_LABEL[r] || r}</span>
          ))}
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-slate-900">
          <Link href={href} className="hover:text-teal-800">{product.name}</Link>
        </h3>
        <p className="line-clamp-2 text-xs text-slate-500">{product.desc}</p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div>
            {product.mrp > product.price && (
              <span className="mr-1 text-xs text-slate-400 line-through">{formatINR(product.mrp)}</span>
            )}
            <span className="text-base font-bold text-slate-900">{formatINR(product.price)}</span>
          </div>
          <Link href={href} className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800">View</Link>
        </div>
      </div>
    </article>
  );
}
