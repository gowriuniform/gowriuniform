import Link from "next/link";

const links = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/packages", label: "Packages" },
  { href: "/medical", label: "Medical" },
  { href: "/schools", label: "Schools" },
  { href: "/size-guide", label: "Size guide" },
  { href: "/cart", label: "Cart" },
  { href: "/login", label: "Login" },
  { href: "/school-admin", label: "School" },
  { href: "/admin/inventory", label: "Inventory" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-3">
        <Link href="/" className="text-lg font-bold tracking-tight text-slate-900">
          Gowri <span className="text-teal-700">Uniforms</span>
        </Link>
        <nav className="flex flex-1 flex-wrap gap-1 text-sm font-medium text-slate-600">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-lg px-3 py-1.5 hover:bg-slate-100 hover:text-slate-900"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
