import Link from "next/link";

export const metadata = { title: "Cart" };

export default function CartPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <h1 className="text-3xl font-bold text-slate-900">Cart</h1>
      <p className="mt-3 text-slate-600">
        Cart and Razorpay checkout come next. Browse the catalog for now.
      </p>
      <Link href="/shop" className="mt-8 inline-block rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-teal-800">
        Continue shopping
      </Link>
    </div>
  );
}
