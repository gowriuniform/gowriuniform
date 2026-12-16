import { ProductCard } from "@/components/ProductCard";
import { PRODUCTS } from "@/lib/products";

type SearchParams = Promise<{ cat?: string; grade?: string; region?: string; q?: string }>;

export const metadata = {
  title: "School Shop",
  description: "Uniforms, bags, books and calculators for grades 3–12 with region and CBSE filters.",
};

export default async function ShopPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const cat = sp.cat || "all";
  const grade = sp.grade || "all";
  const region = sp.region || "all";
  const q = (sp.q || "").toLowerCase();

  let list = PRODUCTS.filter((p) => ["uniforms", "bags", "books", "calculators"].includes(p.cat));
  if (cat !== "all") list = list.filter((p) => p.cat === cat);
  if (grade !== "all") list = list.filter((p) => p.grade === "all" || p.grade === grade);
  if (region !== "all") {
    list = list.filter((p) => {
      if (p.cat !== "uniforms") return true;
      const rs = p.regions?.length ? p.regions : ["pan"];
      return rs.includes(region) || rs.includes("pan");
    });
  }
  if (q) list = list.filter((p) => p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q));

  const selectClass = "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-900">School Shop</h1>
      <p className="mt-1 text-slate-600">Uniforms, bags, books & calculators for grades 3–12</p>
      <div className="mb-6 mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
        <strong>Parents can buy anywhere.</strong> CBSE and state rules protect your choice of vendor.
      </div>
      <form className="mb-8 flex flex-wrap gap-3" method="get">
        <select name="cat" defaultValue={cat} className={selectClass}>
          <option value="all">All categories</option>
          <option value="uniforms">Uniforms</option>
          <option value="bags">School Bags</option>
          <option value="books">Books & Stationery</option>
          <option value="calculators">Calculators</option>
        </select>
        <select name="grade" defaultValue={grade} className={selectClass}>
          <option value="all">All grades</option>
          <option value="3-5">Grades 3–5</option>
          <option value="6-8">Grades 6–8</option>
          <option value="9-12">Grades 9–12</option>
        </select>
        <select name="region" defaultValue={region} className={selectClass}>
          <option value="all">All regions</option>
          <option value="pan">Pan-India</option>
          <option value="north">North / Delhi NCR</option>
          <option value="south">South</option>
          <option value="west">West / Maharashtra</option>
          <option value="east">East / Bengal</option>
          <option value="hills">Hills</option>
        </select>
        <input type="search" name="q" defaultValue={sp.q || ""} placeholder="Search…" className={`${selectClass} min-w-[160px] flex-1`} />
        <button type="submit" className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800">Filter</button>
      </form>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {list.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}
