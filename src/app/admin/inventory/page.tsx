import { getInventory, getLowStock, upsertStock } from "@/app/actions/inventory";
import { PRODUCTS } from "@/lib/products";

export const metadata = { title: "Inventory" };

export default async function InventoryPage() {
  const [stock, low] = await Promise.all([getInventory(), getLowStock()]);
  const productName = (id: string) => PRODUCTS.find((p) => p.id === id)?.name || id;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-900">Inventory</h1>
      <p className="mt-1 text-slate-600">Stock by product and size. Low stock is highlighted.</p>

      {low.length > 0 && (
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <h2 className="font-semibold text-amber-900">Low stock alerts ({low.length})</h2>
          <ul className="mt-2 space-y-1 text-sm text-amber-800">
            {low.map((row: any) => (
              <li key={row.id}>
                {productName(row.product_id)} {row.size ? `(${row.size})` : ""} — {row.quantity} left
              </li>
            ))}
          </ul>
        </div>
      )}

      <form action={upsertStock} className="mt-8 grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-5">
        <input name="product_id" placeholder="Product ID (e.g. u1)" required className="rounded-lg border px-3 py-2 text-sm" />
        <input name="size" placeholder="Size (optional)" className="rounded-lg border px-3 py-2 text-sm" />
        <input name="quantity" type="number" min="0" placeholder="Qty" required className="rounded-lg border px-3 py-2 text-sm" />
        <input name="threshold" type="number" min="0" defaultValue="5" placeholder="Low threshold" className="rounded-lg border px-3 py-2 text-sm" />
        <button type="submit" className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white">Set stock</button>
      </form>

      <div className="mt-8 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Size</th>
              <th className="px-4 py-3">Qty</th>
              <th className="px-4 py-3">Threshold</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {stock.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-slate-500">No stock rows yet. Add one above.</td></tr>
            )}
            {stock.map((row: any) => {
              const low = row.quantity < row.low_stock_threshold;
              return (
                <tr key={row.id} className={low ? "bg-amber-50" : ""}>
                  <td className="px-4 py-3">{productName(row.product_id)}</td>
                  <td className="px-4 py-3">{row.size || "—"}</td>
                  <td className="px-4 py-3 font-medium">{row.quantity}</td>
                  <td className="px-4 py-3">{row.low_stock_threshold}</td>
                  <td className="px-4 py-3">{low ? <span className="text-amber-700 font-semibold">Low</span> : "OK"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
