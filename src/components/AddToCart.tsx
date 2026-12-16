"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { addToCart } from "@/lib/cart";
import type { StockRow } from "@/lib/inventory";

export function AddToCart({
  productId,
  name,
  price,
  sizes,
  stock = [],
}: {
  productId: string;
  name: string;
  price: number;
  sizes?: string[];
  stock?: StockRow[];
}) {
  const [size, setSize] = useState(sizes?.[0] || "");
  const [added, setAdded] = useState(false);
  const router = useRouter();

  const current = useMemo(() => {
    if (!stock.length) return null;
    if (size) return stock.find((s) => s.size === size) || null;
    return stock.find((s) => !s.size) || stock[0] || null;
  }, [stock, size]);

  const out = current ? current.quantity <= 0 : false;
  const low = current ? current.quantity > 0 && current.quantity < current.low_stock_threshold : false;

  function handleAdd() {
    if (out) return;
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
            {sizes.map((s) => {
              const row = stock.find((r) => r.size === s);
              const sizeOut = row ? row.quantity <= 0 : false;
              return (
                <button
                  key={s}
                  type="button"
                  disabled={sizeOut}
                  onClick={() => setSize(s)}
                  className={`rounded-lg border px-3 py-1.5 text-sm ${
                    size === s
                      ? "border-teal-700 bg-teal-50 font-semibold text-teal-800"
                      : sizeOut
                      ? "border-slate-200 text-slate-400 line-through"
                      : "border-slate-300 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {current && (
        <p className={`text-sm font-medium ${out ? "text-red-600" : low ? "text-amber-700" : "text-emerald-700"}`}>
          {out ? "Out of stock" : low ? `Only ${current.quantity} left` : `${current.quantity} in stock`}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleAdd}
          disabled={out}
          className="rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {out ? "Out of stock" : added ? "Added" : "Add to cart"}
        </button>
        <button
          type="button"
          disabled={out}
          onClick={() => {
            handleAdd();
            router.push("/cart");
          }}
          className="rounded-xl border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Buy now
        </button>
      </div>
    </div>
  );
}
