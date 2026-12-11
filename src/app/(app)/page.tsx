import Link from "next/link";
import { LayoutDashboard } from "lucide-react";
import { Card, Input, PageHeader } from "@/components/ui";
import { presetRanges, getDashboard } from "@/lib/queries";
import { formatBRL, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

const isDate = (v: unknown): v is string =>
  typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && new Date(`${v}T00:00:00Z`).toISOString().slice(0, 10) === v;

export default async function HomePage({ searchParams }: { searchParams: Promise<{ de?: string; ate?: string }> }) {
  const sp = await searchParams;
  const presets = presetRanges();
  const def = presets[0];
  let start = isDate(sp.de) ? sp.de : def.start;
  let end = isDate(sp.ate) ? sp.ate : def.end;
  if (start > end) [start, end] = [end, start];
  const d = await getDashboard(start, end);
  const period = `${formatDate(start)} a ${formatDate(end)}`;

  const stats = [
    { label: "Vendas no período", value: formatBRL(d.revenue), hint: `${d.salesCount} venda(s)` },
    { label: "Compras no período", value: formatBRL(d.cost), hint: "Insumos" },
    { label: "Resultado", value: formatBRL(d.profit), hint: "Vendas − compras", tone: d.profit >= 0 ? "text-emerald-700" : "text-red-700" },
    { label: "Produtos ativos", value: String(d.productsCount), hint: "No catálogo" },
  ];

  return (
    <>
      <PageHeader title="Olá, Deliciê! 💗" subtitle={`Resumo de ${period} · só vendas pagas`} icon={<LayoutDashboard />} />
      <div className="-mx-4 mb-3 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        {presets.map((p) => {
          const active = p.start === start && p.end === end;
          return (
            <Link
              key={p.key}
              href={`/?de=${p.start}&ate=${p.end}`}
              aria-current={active ? "true" : undefined}
              className={`shrink-0 rounded-full border px-3 py-2 text-sm font-medium whitespace-nowrap transition ${active ? "border-rosa-600 bg-rosa-600 text-white" : "border-cacau-200 bg-white text-cacau-700 hover:border-rosa-300 hover:bg-rosa-50"}`}
            >
              {p.label}
            </Link>
          );
        })}
      </div>
      <form method="get" className="mb-6 grid grid-cols-2 items-end gap-3 rounded-2xl border border-cacau-100 bg-white p-3 shadow-sm sm:flex sm:flex-wrap sm:p-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium uppercase tracking-wide text-cacau-500">Data início</span>
          <Input name="de" type="date" defaultValue={start} required />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium uppercase tracking-wide text-cacau-500">Data fim</span>
          <Input name="ate" type="date" defaultValue={end} required />
        </label>
        <button type="submit" className="col-span-2 rounded-lg bg-rosa-600 px-4 py-2 text-sm font-medium text-white hover:bg-rosa-700">Filtrar</button>
      </form>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="p-3! sm:p-6!">
            <p className="text-xs uppercase tracking-wide text-cacau-500">{s.label}</p>
            <p className={`mt-2 font-display text-lg font-semibold break-words sm:text-2xl ${s.tone ?? "text-cacau-900"}`}>{s.value}</p>
            <p className="mt-1 text-xs text-cacau-500">{s.hint}</p>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Mais vendidos no período">
          {d.topProducts.length === 0 ? (
            <p className="text-sm text-cacau-500">Nenhuma venda paga no período.</p>
          ) : (
            <ul className="space-y-3">
              {d.topProducts.map((p, i) => (
                <li key={p.name} className="flex items-center gap-3">
                  <span className="grid size-7 place-items-center rounded-full bg-rosa-100 text-xs font-semibold text-rosa-700">{i + 1}</span>
                  <span className="min-w-0 flex-1 truncate text-sm">{p.name}</span>
                  <span className="shrink-0 text-sm text-cacau-500">{p.qty} un</span>
                  <span className="w-20 shrink-0 text-right text-sm font-medium sm:w-24">{formatBRL(p.revenue)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Atalhos">
          <div className="grid grid-cols-2 gap-3">
            {[
              { href: "/vendas", label: "Nova venda", emoji: "🛍️" },
              { href: "/compras", label: "Nova compra", emoji: "🛒" },
              { href: "/produtos", label: "Novo produto", emoji: "🍫" },
              { href: "/cotacoes", label: "Nova cotação", emoji: "📋" },
            ].map((a) => (
              <Link key={a.href} href={a.href as "/vendas"} className="rounded-xl border border-cacau-100 p-3 transition sm:p-4 hover:border-rosa-300 hover:bg-rosa-50">
                <span className="text-2xl">{a.emoji}</span>
                <p className="mt-2 text-sm font-medium">{a.label}</p>
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
