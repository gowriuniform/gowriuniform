import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ReorderButton } from "./ReorderButton";

export const metadata = { title: "Orders" };

export default async function OrdersPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/account/orders");

  const { data: orders } = await supabase
    .from("orders")
    .select("id, status, total_inr, created_at, delivery_mode")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const orderIds = orders?.map((o) => o.id) || [];
  const { data: items } = orderIds.length
    ? await supabase
        .from("order_items")
        .select("order_id, product_name, size, qty, unit_price_inr")
        .in("order_id", orderIds)
    : { data: [] };

  const itemsByOrder: Record<string, any[]> = {};
  items?.forEach((i) => {
    if (!itemsByOrder[i.order_id]) itemsByOrder[i.order_id] = [];
    itemsByOrder[i.order_id].push(i);
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <p className="text-sm text-slate-500">
        <Link href="/account" className="hover:text-teal-700">Account</Link> / Orders
      </p>
      <h1 className="mt-2 text-3xl font-bold text-slate-900">Orders</h1>
      <p className="mt-1 text-slate-600">View past orders and reorder with one click.</p>

      <div className="mt-8 space-y-4">
        {orders?.map((o) => (
          <div key={o.id} className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm text-slate-500">{new Date(o.created_at).toLocaleDateString("en-IN")}</p>
                <p className="font-semibold text-slate-900">₹{o.total_inr.toLocaleString("en-IN")} · {o.status}</p>
              </div>
              <ReorderButton orderId={o.id} />
            </div>
            <ul className="mt-3 space-y-1 text-sm text-slate-600">
              {itemsByOrder[o.id]?.map((i, idx) => (
                <li key={idx}>
                  {i.product_name}{i.size ? ` (${i.size})` : ""} × {i.qty}
                </li>
              ))}
            </ul>
          </div>
        ))}
        {!orders?.length && (
          <p className="text-sm text-slate-500">No orders yet. <Link href="/shop" className="text-teal-700 hover:underline">Start shopping</Link></p>
        )}
      </div>
    </div>
  );
}
