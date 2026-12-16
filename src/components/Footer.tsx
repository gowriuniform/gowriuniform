import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-orange-100 bg-gradient-to-b from-amber-50 to-orange-50">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:grid-cols-3">
        <div>
          <p className="font-semibold text-slate-900">Gowri Uniforms</p>
          <p className="mt-2 text-sm text-slate-600">
            School uniforms & medical workwear for India. Parents can buy anywhere —
            CBSE and state rules protect your choice of vendor.
          </p>
        </div>
        <div>
          <p className="font-semibold text-slate-900">Shop</p>
          <ul className="mt-2 space-y-1 text-sm text-slate-600">
            <li>
              <Link href="/shop" className="hover:text-orange-600">
                School catalog
              </Link>
            </li>
            <li>
              <Link href="/medical" className="hover:text-orange-600">
                Scrubs & coats
              </Link>
            </li>
            <li>
              <Link href="/schools" className="hover:text-orange-600">
                School finder
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-slate-900">Help</p>
          <ul className="mt-2 space-y-1 text-sm text-slate-600">
            <li>
              <Link href="/size-guide" className="hover:text-orange-600">
                Indian size guide
              </Link>
            </li>
            <li>
              <Link href="/cart" className="hover:text-orange-600">
                Cart
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-orange-100 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Gowri Uniforms · Made for India’s everyday
      </div>
    </footer>
  );
}
