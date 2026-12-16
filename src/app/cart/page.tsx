"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getCart, updateQty, cartTotal, type CartItem } from "@/lib/cart";
import { CheckoutButton } from "./CheckoutButton";

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);

  const refresh = () => setItems(getCart());

  useEffect(() => {
    refresh();
    window.addEventListener("cart-updated", refresh);
    return () => window.removeEventListener("cart-updated", refresh);
  }, []);

  const total = cartTotal(items);

  if (!items.length) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="text-3xl font-bold text-slate-900">Cart</h1>
        <p className="mt-3 text-slate-600">Your cart is empty.</p>
        <Link href="/shop" className="mt-8 inline-block rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-teal-800">
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-3xl font-bold text-slate-900">Cart</h1>
      <div className="mt-8 space-y-4">
        {items.map((item, idx) => (
          <div key={idx} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4">
            <div>
              <p className="font-medium text-slate-900">{item.name}</p>
              {item.size && <p className="text-sm text-slate-500">Size: {item.size}</p>}
              <p className="text-sm text-slate-600">₹{item.price.toLocaleString("en-IN")} each</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => updateQty(idx, item.qty - 1)} className="h-8 w-8 rounded-lg border text-sm">−</button>
              <span className="w-6 text-center text-sm">{item.qty}</span>
              <button onClick={() => updateQty(idx, item.qty + 1)} className="h-8 w-8 rounded-lg border text-sm">+</button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-6">
        <p className="text-lg font-semibold text-slate-900">Total: ₹{total.toLocaleString("en-IN")}</p>
        <CheckoutButton items={items} total={total} />
      </div>
    </div>
  );
}
