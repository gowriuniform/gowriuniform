"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createRazorpayOrder, verifyRazorpayPayment, type CheckoutItem } from "@/app/actions/razorpay";
import { clearCart } from "@/lib/cart";

declare global {
  interface Window {
    Razorpay: any;
  }
}

function loadRazorpay(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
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
    const loaded = await loadRazorpay();
    if (!loaded) {
      setError("Could not load Razorpay.");
      setLoading(false);
      return;
    }

    const res = await createRazorpayOrder(items);
    if ("error" in res && res.error) {
      setError(res.error);
      setLoading(false);
      return;
    }
    if (!("razorpayOrderId" in res)) {
      setError("Unexpected response.");
      setLoading(false);
      return;
    }

    const options = {
      key: res.keyId,
      amount: res.amount,
      currency: res.currency,
      name: "Gowri Uniforms",
      description: "School uniforms & more",
      order_id: res.razorpayOrderId,
      prefill: res.prefill,
      theme: { color: "#0f766e" },
      handler: async (response: any) => {
        const verify = await verifyRazorpayPayment({
          ...response,
          orderId: res.orderId,
        });
        if (verify.ok) {
          clearCart();
          router.push("/account/orders?success=1");
        } else {
          setError(verify.error || "Verification failed.");
        }
        setLoading(false);
      },
      modal: {
        ondismiss: () => setLoading(false),
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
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
