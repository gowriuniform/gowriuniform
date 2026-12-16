import Link from "next/link";
import { notFound } from "next/navigation";
import { findBySlug, PRODUCTS, productSlug } from "@/lib/products";
import { formatINR, REGION_LABEL } from "@/lib/format";
import { SCHOOL_SIZE_CHART, MED_SIZE_CHART, SHOE_SIZE_CHART } from "@/lib/size";
import { AddToCart } from "@/components/AddToCart";
import { ShoeSizeChart } from "@/components/ShoeSizeChart";
import { getStockForProduct } from "@/lib/inventory";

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

  const stock = await getStockForProduct(product.id);

  const isShoe = product.cat === "shoes" && product.id !== "sh12";
  const needsSize = isShoe || ["uniforms", "scrubs", "coats"].includes(product.cat);
  const sizes = needsSize
    ? isShoe
      ? SHOE_SIZE_CHART.map((r) => r.size)
      : product.cat === "uniforms"
        ? SCHOOL_SIZE_CHART.map((r) => r.size)
        : MED_SIZE_CHART.map((r) => r.size)
    : undefined;

  const emoji =
    product.cat === "bags"
      ? "🎒"
      : product.cat === "shoes"
        ? "👟"
        : product.cat === "scrubs" || product.cat === "coats"
          ? "🩺"
          : product.cat === "supplies"
            ? "✏️"
            : "👕";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="mb-4 text-sm text-slate-500">
        <Link href="/shop" className="hover:text-teal-700">Shop</Link> / {product.cat}
      </p>
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="flex aspect-square items-center justify-center rounded-3xl bg-gradient-to-br from-slate-100 to-slate-200 text-7xl">
          {emoji}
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
          <div className="mt-8">
            <AddToCart
              productId={product.id}
              name={product.name}
              price={product.price}
              sizes={sizes}
              stock={stock}
            />
          </div>
          <p className="mt-4 text-xs text-slate-500">
            <Link href="/size-guide" className="font-medium text-teal-700 hover:underline">Open size guide</Link>
          </p>
        </div>
      </div>

      {isShoe && (
        <section className="mt-12">
          <h2 className="text-xl font-semibold text-slate-900">Shoe size chart</h2>
          <p className="mt-1 text-sm text-slate-500">
            Measure the longer foot in cm (heel to longest toe). If between sizes, choose the larger size.
          </p>
          <div className="mt-4">
            <ShoeSizeChart />
          </div>
        </section>
      )}
    </div>
  );
}
