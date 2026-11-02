import Link from "next/link";
import { LayoutDashboard } from "lucide-react";
import { Card, PageHeader } from "@/components/ui";
import { getDashboard } from "@/lib/queries";
import { formatBRL } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const d = await getDashboard();
  const month = new Date().toLocaleDateString("pt-BR", { month: "long", year: "numeric", timeZone: "America/Sao_Paulo" });

  const stats = [
    { label: "Vendas no mês", value: formatBRL(d.revenue), hint: `${d.salesCount} venda(s)` },
    { label: "Compras no mês", value: formatBRL(d.cost), hint: "Insumos" },
    { label: "Resultado", value: formatBRL(d.profit), hint: "Vendas − compras", tone: d.profit >= 0 ? "text-emerald-700" : "text-red-700" },
    { label: "Produtos ativos", value: String(d.productsCount), hint: "No catálogo" },
  ];

  return (
    <>
      <PageHeader title="Olá, Deliciê! 💗" subtitle={`Resumo de ${month}`} icon={<LayoutDashboard />} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <p className="text-xs uppercase tracking-wide text-cacau-500">{s.label}</p>
            <p className={`mt-2 font-display text-2xl font-semibold ${s.tone ?? "text-cacau-900"}`}>{s.value}</p>
            <p className="mt-1 text-xs text-cacau-500">{s.hint}</p>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Mais vendidos no mês">
          {d.topProducts.length === 0 ? (
            <p className="text-sm text-cacau-500">Nenhuma venda este mês ainda.</p>
          ) : (
            <ul className="space-y-3">
              {d.topProducts.map((p, i) => (
                <li key={p.name} className="flex items-center gap-3">
                  <span className="grid size-7 place-items-center rounded-full bg-rosa-100 text-xs font-semibold text-rosa-700">{i + 1}</span>
                  <span className="flex-1 text-sm">{p.name}</span>
                  <span className="text-sm text-cacau-500">{p.qty} un</span>
                  <span className="w-24 text-right text-sm font-medium">{formatBRL(p.revenue)}</span>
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
              <Link key={a.href} href={a.href as "/vendas"} className="rounded-xl border border-cacau-100 p-4 transition hover:border-rosa-300 hover:bg-rosa-50">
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
