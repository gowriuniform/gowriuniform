"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createCashfreeOrder, verifyCashfreeOrder, type CheckoutItem } from "@/app/actions/cashfree";
import { clearCart } from "@/lib/cart";

declare global {
  interface Window {
    Cashfree: any;
  }
}

function loadCashfree(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Cashfree) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CheckoutButton({ items, total }: { items: CheckoutItem[]; total: number }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function pay() {
    setLoading(true);
    setError("");
    const loaded = await loadCashfree();
    if (!loaded) {
      setError("Could not load Cashfree.");
      setLoading(false);
      return;
    }

    const res = await createCashfreeOrder(items);
    if ("error" in res && res.error) {
      setError(res.error);
      setLoading(false);
      return;
    }
    if (!("paymentSessionId" in res)) {
      setError("Unexpected response.");
      setLoading(false);
      return;
    }

    const cashfree = window.Cashfree({
      mode: res.mode === "production" ? "production" : "sandbox",
    });

    cashfree.checkout({
      paymentSessionId: res.paymentSessionId,
      redirectTarget: "_modal",
    }).then(async (result: any) => {
      if (result.error) {
        setError(result.error.message || "Payment cancelled.");
        setLoading(false);
        return;
      }
      // Verify on server
      const verify = await verifyCashfreeOrder(res.cashfreeOrderId, res.dbOrderId);
      if (verify.ok) {
        clearCart();
        router.push("/account/orders?success=1");
      } else {
        setError(verify.error || "Verification failed.");
      }
      setLoading(false);
    }).catch(() => {
      setError("Checkout failed.");
      setLoading(false);
    });
  }

  return (
    <div className="text-right">
      <button
        onClick={pay}
        disabled={loading}
        className="rounded-xl bg-teal-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
      >
        {loading ? "Processing…" : `Pay ₹${total.toLocaleString("en-IN")}`}
      </button>
      {error && <p className="mt-2 text-sm text-rose-700">{error}</p>}
    </div>
  );
}
