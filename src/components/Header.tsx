import Link from "next/link";

const links = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "School uniforms" },
  { href: "/packages", label: "Packages" },
  { href: "/medical", label: "Medical workwear" },
  { href: "/schools", label: "Find your school" },
  { href: "/size-guide", label: "Size guide" },
  { href: "/cart", label: "Cart" },
  { href: "/login", label: "Login" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm">
      <div className="h-1.5 bg-gradient-to-r from-sky-400 via-amber-300 to-orange-400" />
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight text-slate-900">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-600 text-sm font-bold text-white">G</span>
          Gowri <span className="text-orange-500">Uniforms</span>
        </Link>
        <nav className="flex flex-1 flex-wrap gap-1 text-sm font-medium text-slate-600">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-lg px-3 py-1.5 hover:bg-sky-50 hover:text-sky-800"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
