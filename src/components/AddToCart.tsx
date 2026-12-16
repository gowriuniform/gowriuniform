"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { addToCart } from "@/lib/cart";

export function AddToCart({
  productId,
  name,
  price,
  sizes,
}: {
  productId: string;
  name: string;
  price: number;
  sizes?: string[];
}) {
  const [size, setSize] = useState(sizes?.[0] || "");
  const [added, setAdded] = useState(false);
  const router = useRouter();

  function handleAdd() {
    addToCart({ productId, name, price, size: size || undefined });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <div className="space-y-4">
      {sizes && sizes.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-semibold text-slate-800">Size</p>
          <div className="flex flex-wrap gap-2">
            {sizes.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSize(s)}
                className={`rounded-lg border px-3 py-1.5 text-sm ${
                  size === s
                    ? "border-teal-700 bg-teal-50 font-semibold text-teal-800"
                    : "border-slate-300 text-slate-700 hover:bg-slate-50"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleAdd}
          className="rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-teal-800"
        >
          {added ? "Added" : "Add to cart"}
        </button>
        <button
          type="button"
          onClick={() => {
            handleAdd();
            router.push("/cart");
          }}
          className="rounded-xl border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
        >
          Buy now
        </button>
      </div>
    </div>
  );
}
