import { SHOE_SIZE_CHART } from "@/lib/size";

export function ShoeSizeChart({ compact = false }: { compact?: boolean }) {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <img
          src="/size-charts/how-to-measure-foot.svg"
          alt="How to measure foot length from heel to longest toe"
          className="w-full rounded-xl border border-slate-200 bg-[#FFF8F0]"
        />
        <img
          src="/size-charts/shoe-size-chart.svg"
          alt="Visual school shoe size chart from size 1 to 13"
          className="w-full rounded-xl border border-slate-200 bg-[#FFF8F0]"
        />
      </div>
      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-100 text-slate-700">
            <tr>
              <th className="px-3 py-2 font-semibold">Size</th>
              <th className="px-3 py-2 font-semibold">Foot (cm)</th>
              {!compact && <th className="px-3 py-2 font-semibold">UK</th>}
              {!compact && <th className="px-3 py-2 font-semibold">EU</th>}
              <th className="px-3 py-2 font-semibold">Approx age</th>
            </tr>
          </thead>
          <tbody>
            {SHOE_SIZE_CHART.map((r) => (
              <tr key={r.size} className="border-t border-slate-100">
                <td className="px-3 py-1.5 font-medium">{r.size}</td>
                <td className="px-3 py-1.5">{r.footCm}</td>
                {!compact && <td className="px-3 py-1.5">{r.uk}</td>}
                {!compact && <td className="px-3 py-1.5">{r.eu}</td>}
                <td className="px-3 py-1.5 text-slate-500">{r.age}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
