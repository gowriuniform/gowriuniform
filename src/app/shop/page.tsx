import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { PRODUCTS } from "@/lib/products";

type SearchParams = Promise<{ cat?: string; grade?: string; region?: string; gender?: string; q?: string }>;

export const metadata = {
  title: "School Shop",
  description: "Uniforms, shoes, bags, books, supplies and calculators for grades 3–12.",
};

export default async function ShopPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const cat = sp.cat || "all";
  const grade = sp.grade || "all";
  const region = sp.region || "all";
  const gender = sp.gender || "all";
  const q = (sp.q || "").toLowerCase();

  let list = PRODUCTS.filter((p) => ["uniforms", "bags", "books", "calculators", "supplies", "shoes"].includes(p.cat));
  if (cat !== "all") list = list.filter((p) => p.cat === cat);
  if (grade !== "all") list = list.filter((p) => p.grade === "all" || p.grade === grade);
  if (region !== "all") {
    list = list.filter((p) => {
      if (p.cat !== "uniforms") return true;
      const rs = p.regions?.length ? p.regions : ["pan"];
      return rs.includes(region) || rs.includes("pan");
    });
  }
  if (gender !== "all") list = list.filter((p) => p.gender === gender || p.gender === "unisex");
  if (q) list = list.filter((p) => p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q));

  const girls = list.filter((p) => p.cat === "uniforms" && p.gender === "girl");
  const boys = list.filter((p) => p.cat === "uniforms" && p.gender === "boy");
  const supplies = list.filter((p) => p.cat === "supplies");
  const shoes = list.filter((p) => p.cat === "shoes");
  const rest = list.filter((p) => !["supplies", "shoes"].includes(p.cat) && !(p.cat === "uniforms" && (p.gender === "girl" || p.gender === "boy")));
  const showUniformSections = (cat === "all" || cat === "uniforms") && gender === "all";
  const showSupplies = supplies.length > 0 && (cat === "all" || cat === "supplies");
  const showShoes = shoes.length > 0 && (cat === "all" || cat === "shoes");

  const selectClass = "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-900">School Shop</h1>
      <p className="mt-1 text-slate-600">Uniforms, shoes, bags, books, supplies & calculators for grades 3–12</p>
      <div className="mb-6 mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
        <strong>Parents can buy anywhere.</strong> CBSE and state rules protect your choice of vendor.
      </div>

      <form className="mb-6 flex flex-wrap gap-3" method="get">
        <select name="cat" defaultValue={cat} className={selectClass}>
          <option value="all">All categories</option>
          <option value="uniforms">Uniforms</option>
          <option value="shoes">School shoes</option>
          <option value="supplies">School supplies</option>
          <option value="bags">School Bags</option>
          <option value="books">Books & Stationery</option>
          <option value="calculators">Calculators</option>
        </select>
        <select name="gender" defaultValue={gender} className={selectClass}>
          <option value="all">All</option>
          <option value="girl">Girls</option>
          <option value="boy">Boys</option>
          <option value="unisex">Unisex</option>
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

      {(showUniformSections || showSupplies || showShoes) && (
        <nav className="mb-8 flex flex-wrap gap-2">
          {showUniformSections && girls.length > 0 && (
            <Link href="#girls-uniforms" className="rounded-full bg-pink-50 px-4 py-1.5 text-sm font-semibold text-pink-800 hover:bg-pink-100">
              Girls uniforms ({girls.length})
            </Link>
          )}
          {showUniformSections && boys.length > 0 && (
            <Link href="#boys-uniforms" className="rounded-full bg-sky-50 px-4 py-1.5 text-sm font-semibold text-sky-800 hover:bg-sky-100">
              Boys uniforms ({boys.length})
            </Link>
          )}
          {showShoes && (
            <Link href="#shoes" className="rounded-full bg-slate-100 px-4 py-1.5 text-sm font-semibold text-slate-800 hover:bg-slate-200">
              School shoes ({shoes.length})
            </Link>
          )}
          {showSupplies && (
            <Link href="#supplies" className="rounded-full bg-amber-50 px-4 py-1.5 text-sm font-semibold text-amber-800 hover:bg-amber-100">
              School supplies ({supplies.length})
            </Link>
          )}
          {showUniformSections && rest.length > 0 && (
            <Link href="#more-school" className="rounded-full bg-slate-100 px-4 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-200">
              More school items ({rest.length})
            </Link>
          )}
        </nav>
      )}

      {showUniformSections && girls.length > 0 && (
        <section id="girls-uniforms" className="mb-12 scroll-mt-24">
          <div className="mb-5 flex items-end justify-between gap-4 border-b border-pink-100 pb-3">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Girls uniforms</h2>
              <p className="text-sm text-slate-500">Pinafores, skirts, salwar sets and dresses</p>
            </div>
            <span className="text-sm text-slate-400">{girls.length} styles</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {girls.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {showUniformSections && boys.length > 0 && (
        <section id="boys-uniforms" className="mb-12 scroll-mt-24">
          <div className="mb-5 flex items-end justify-between gap-4 border-b border-sky-100 pb-3">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Boys uniforms</h2>
              <p className="text-sm text-slate-500">Shirts, shorts, trousers and sets</p>
            </div>
            <span className="text-sm text-slate-400">{boys.length} styles</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {boys.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {showShoes && (
        <section id="shoes" className="mb-12 scroll-mt-24">
          <div className="mb-5 flex items-end justify-between gap-4 border-b border-slate-200 pb-3">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">School shoes</h2>
              <p className="text-sm text-slate-500">Black formal shoes and white / sports shoes</p>
            </div>
            <span className="text-sm text-slate-400">{shoes.length} styles</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {shoes.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {showSupplies && (
        <section id="supplies" className="mb-12 scroll-mt-24">
          <div className="mb-5 flex items-end justify-between gap-4 border-b border-amber-100 pb-3">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">School supplies</h2>
              <p className="text-sm text-slate-500">Pencils, crayons, bottles, tiffins and more</p>
            </div>
            <span className="text-sm text-slate-400">{supplies.length} items</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {supplies.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      <section id="more-school" className="scroll-mt-24">
        {showUniformSections && rest.length > 0 && (
          <div className="mb-5 flex items-end justify-between gap-4 border-b border-slate-200 pb-3">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">More school items</h2>
              <p className="text-sm text-slate-500">Unisex uniforms, bags, books and more</p>
            </div>
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {(showUniformSections || showSupplies || showShoes ? rest : list).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
        {list.length === 0 && (
          <p className="py-12 text-center text-slate-500">No products match these filters.</p>
        )}
      </section>
    </div>
  );
}
