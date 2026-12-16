import { ProductCard } from "@/components/ProductCard";
import { PRODUCTS } from "@/lib/products";

export const metadata = { title: "Medical Workwear" };

export default function MedicalPage() {
  const list = PRODUCTS.filter((p) => ["scrubs", "coats"].includes(p.cat));
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-900">Medical Workwear</h1>
      <p className="mt-1 text-slate-600">
        Nursing scrubs, OT suits, doctor coats and lab coats — popular hospital styles for India.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {list.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}
