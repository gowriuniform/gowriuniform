import { SCHOOL_SIZE_CHART, MED_SIZE_CHART, recommendSchoolSize, recommendShoeSize } from "@/lib/size";
import { ShoeSizeChart } from "@/components/ShoeSizeChart";

export const metadata = {
  title: "Size guide",
  description: "Indian school uniform numeric sizes, shoe sizes and medical letter sizes.",
};

export default function SizeGuidePage() {
  const demo = recommendSchoolSize(32, "regular");
  const shoeDemo = recommendShoeSize(16);
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-900">Indian size guide</h1>
      <p className="mt-2 text-slate-600">
        School uniforms use <strong>numeric sizes</strong> where the size number is approximately the chest in inches (size 30 ≈ 30″).
      </p>

      <h2 className="mt-10 text-xl font-semibold text-slate-900">School sizes</h2>
      <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-100 text-slate-700">
            <tr>
              <th className="px-4 py-3 font-semibold">Size</th>
              <th className="px-4 py-3 font-semibold">Chest (in)</th>
              <th className="px-4 py-3 font-semibold">Waist (in)</th>
              <th className="px-4 py-3 font-semibold">Approx age</th>
            </tr>
          </thead>
          <tbody>
            {SCHOOL_SIZE_CHART.map((r) => (
              <tr key={r.size} className="border-t border-slate-100">
                <td className="px-4 py-2 font-medium">{r.size}</td>
                <td className="px-4 py-2">{r.chest}</td>
                <td className="px-4 py-2">{r.waist ?? "—"}</td>
                <td className="px-4 py-2 text-slate-500">{r.age ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-slate-500">Example: chest 32″ regular → size <strong>{demo.size}</strong>.</p>

      <h2 className="mt-10 text-xl font-semibold text-slate-900">School shoes</h2>
      <p className="mt-2 text-sm text-slate-600">
        Measure the longer foot in centimetres (heel to longest toe, standing). If you are between two sizes, pick the larger one. Used on every school and sports shoe.
      </p>
      <div className="mt-4">
        <ShoeSizeChart />
      </div>
      <p className="mt-3 text-sm text-slate-500">Example: foot 16 cm → size <strong>{shoeDemo.size}</strong> (UK {shoeDemo.uk} / EU {shoeDemo.eu}).</p>

      <h2 className="mt-10 text-xl font-semibold text-slate-900">Medical / scrubs</h2>
      <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-100 text-slate-700">
            <tr>
              <th className="px-4 py-3 font-semibold">Size</th>
              <th className="px-4 py-3 font-semibold">Chest (in)</th>
            </tr>
          </thead>
          <tbody>
            {MED_SIZE_CHART.map((r) => (
              <tr key={r.size} className="border-t border-slate-100">
                <td className="px-4 py-2 font-medium">{r.size}</td>
                <td className="px-4 py-2">{r.chest}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
