"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, LayoutDashboard, LogOut, Package, ShoppingBag, ShoppingCart } from "lucide-react";
import { logout } from "@/actions/auth";

const links = [
  { href: "/", label: "Início", icon: LayoutDashboard },
  { href: "/vendas", label: "Vendas", icon: ShoppingBag },
  { href: "/compras", label: "Compras", icon: ShoppingCart },
  { href: "/produtos", label: "Produtos", icon: Package },
  { href: "/cotacoes", label: "Cotações", icon: ClipboardList },
] as const;

export function Sidebar() {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      {/* Mobile: cabeçalho compacto no topo */}
      <header className="safe-top sticky top-0 z-20 flex items-center gap-3 bg-cacau-900 px-4 py-3 text-cacau-100 md:hidden">
        <span className="grid size-9 place-items-center rounded-full bg-rosa-300 text-lg">🍫</span>
        <p className="flex-1 font-display text-lg font-semibold leading-tight text-white">
          Deliciê <span className="ml-1 text-[10px] font-normal tracking-[0.25em] text-rosa-200 uppercase">Chocolates</span>
        </p>
        <form action={logout}>
          <button type="submit" aria-label="Sair" title="Sair" className="rounded-md p-2 text-cacau-200 hover:bg-cacau-800">
            <LogOut className="size-5" />
          </button>
        </form>
      </header>

      {/* Desktop/tablet: barra lateral */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col bg-cacau-900 text-cacau-100 md:flex">
        <div className="flex items-center gap-3 px-6 py-8">
          <span className="grid size-10 place-items-center rounded-full bg-rosa-300 text-xl">🍫</span>
          <div>
            <p className="font-display text-xl font-semibold leading-tight text-white">Deliciê</p>
            <p className="text-xs tracking-[0.25em] text-rosa-200 uppercase">Chocolates</p>
          </div>
        </div>
        <nav className="flex flex-col gap-1 px-3">
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium whitespace-nowrap transition ${
                isActive(href) ? "bg-rosa-300 text-cacau-900" : "hover:bg-cacau-800"
              }`}
            >
              <Icon className="size-4" />
              {label}
            </Link>
          ))}
        </nav>
        <form action={logout} className="mt-auto px-3">
          <button type="submit" className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-cacau-200 transition hover:bg-cacau-800">
            <LogOut className="size-4" />
            Sair
          </button>
        </form>
        <p className="px-6 py-6 text-xs text-cacau-400">Feito com amor & cacau 💗</p>
      </aside>

      {/* Mobile: barra de abas fixa na base (estilo app) */}
      <nav
        aria-label="Navegação principal"
        className="safe-bottom fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-cacau-800 bg-cacau-900 text-cacau-200 md:hidden"
      >
        {links.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={isActive(href) ? "page" : undefined}
            className={`flex flex-col items-center gap-0.5 px-1 py-2 text-[11px] font-medium transition ${
              isActive(href) ? "text-rosa-300" : "active:bg-cacau-800"
            }`}
          >
            <Icon className="size-5" />
            {label}
          </Link>
        ))}
      </nav>
    </>
  );
}
