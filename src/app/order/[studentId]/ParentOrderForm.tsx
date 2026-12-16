"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { addToCart } from "@/lib/cart";

export function ParentOrderForm({ studentId, defaultSize }: { studentId: string; defaultSize: string }) {
  const [size, setSize] = useState(defaultSize);
  const router = useRouter();

  function addKit() {
    addToCart({
      productId: "school-kit",
      name: "School kit (shared link)",
      price: 850,
      size: size || undefined,
      childId: studentId,
    });
    router.push("/cart");
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700">Confirm size</label>
        <input
          value={size}
          onChange={(e) => setSize(e.target.value)}
          placeholder="Size"
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>
      <button
        onClick={addKit}
        className="w-full rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
      >
        Add recommended kit to cart
      </button>
    </div>
  );
}
