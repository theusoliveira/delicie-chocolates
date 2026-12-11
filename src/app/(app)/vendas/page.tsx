import type { Metadata } from "next";
import { ShoppingBag } from "lucide-react";
import { deleteSale } from "@/actions/sales";
import { DeleteButton } from "@/components/forms";
import { LinkifiedText } from "@/components/linkified-text";
import { Modal } from "@/components/modal";
import { SaleForm } from "@/components/sale-form";
import { SalePaidCheckbox } from "@/components/sale-paid-checkbox";
import { SearchableTable } from "@/components/searchable-table";
import { Card, PageHeader, RowActions, Td } from "@/components/ui";
import { getProducts, getSales } from "@/lib/queries";
import { formatBRL, formatDate, todayISO } from "@/lib/format";

export const metadata: Metadata = { title: "Vendas" };
export const dynamic = "force-dynamic";

export default async function VendasPage() {
  const [products, sales] = await Promise.all([getProducts(), getSales()]);
  const active = products.filter((p) => p.active).map(({ id, name, price, unit }) => ({ id, name, price, unit }));
  const total = sales.reduce((acc, s) => acc + (s.paid ? Number(s.total) : 0), 0);
  const today = todayISO();

  return (
    <>
      <PageHeader
        title="Vendas"
        subtitle="Registre cada docinho vendido"
        icon={<ShoppingBag />}
        action={<Modal variant="new" label="Nova venda" title="Nova venda" size="lg"><SaleForm products={active} today={today} /></Modal>}
      />
      <Card title="Histórico de vendas" action={<span className="text-sm text-cacau-500">Total pago:<b className="text-cacau-900">{formatBRL(total)}</b></span>}>
        <SearchableTable
          head={["Data", "Cliente", "Itens", "Pagamento", "Entrega", "Total", "Pago", ""]}
          placeholder="Buscar venda…"
          rows={sales.map((s) => {
            // na edição, inclui também produtos inativos já usados nesta venda
            const options = [...active];
            for (const i of s.items) {
              const p = products.find((x) => x.id === i.productId);
              if (p && !options.some((o) => o.id === p.id)) options.push({ id: p.id, name: p.name, price: p.price, unit: p.unit });
            }
            const search = `${formatDate(s.soldAt)} ${s.customer ?? ""} ${s.notes ?? ""} ${s.items.map((i) => i.productName).join(" ")} ${s.paymentMethod ?? ""} ${s.paid ? "pago" : "pendente"} ${s.deliveryDate ? formatDate(s.deliveryDate) : ""} ${formatBRL(s.total)}`;
            return {
              key: s.id,
              search,
              node: (
              <tr key={s.id} className="align-top">
                <Td label="Data" className="whitespace-nowrap">{formatDate(s.soldAt)}</Td>
                <Td label="Cliente">
                  {s.customer ?? <span className="text-cacau-500">—</span>}
                  {s.notes && <LinkifiedText text={s.notes} className="max-w-[16rem] text-xs text-cacau-500" />}
                </Td>
                <Td label="Itens">
                  <ul className="space-y-0.5 text-xs">
                    {s.items.map((i, idx) => (
                      <li key={idx}>{i.quantity}× {i.productName} <span className="text-cacau-500">({formatBRL(i.unitPrice)})</span></li>
                    ))}
                  </ul>
                </Td>
                <Td label="Pagamento" className="whitespace-nowrap">{s.paymentMethod ?? <span className="text-cacau-500">—</span>}</Td>
                <Td label="Entrega" className="whitespace-nowrap">{s.deliveryDate ? formatDate(s.deliveryDate) : <span className="text-cacau-500">—</span>}</Td>
                <Td label="Total" className="font-medium whitespace-nowrap">{formatBRL(s.total)}</Td>
                <Td label="Pago" className="whitespace-nowrap"><SalePaidCheckbox id={s.id} paid={s.paid} /></Td>
                <RowActions>
                  <Modal variant="edit" title="Editar venda" size="lg"><SaleForm products={options} today={today} sale={s} /></Modal>
                  <DeleteButton action={deleteSale.bind(null, s.id)} confirmText="Excluir esta venda?" />
                </RowActions>
              </tr>
              ),
            };
          })}
        />
      </Card>
    </>
  );
}
