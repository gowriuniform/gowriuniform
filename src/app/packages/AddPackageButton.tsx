"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { addToCart } from "@/lib/cart";
import type { PricedPackage } from "@/lib/packages";

export function AddPackageButton({ pkg }: { pkg: PricedPackage }) {
  const [added, setAdded] = useState(false);
  const router = useRouter();

  function add() {
    addToCart({
      productId: pkg.id,
      name: pkg.name,
      price: pkg.price,
    });
    setAdded(true);
    setTimeout(() => router.push("/cart"), 400);
  }

  return (
    <button
      onClick={add}
      disabled={added}
      className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-70"
    >
      {added ? "Added" : "Add kit"}
    </button>
  );
}
