import type { Metadata } from "next";
import { ShoppingCart } from "lucide-react";
import { deletePurchase } from "@/actions/purchases";
import { DeleteButton } from "@/components/forms";
import { PurchaseForm } from "@/components/entity-forms";
import { Modal } from "@/components/modal";
import { SearchableTable } from "@/components/searchable-table";
import { Card, PageHeader, RowActions, Td } from "@/components/ui";
import { getPurchases } from "@/lib/queries";
import { formatBRL, formatDate, formatQty } from "@/lib/format";

export const metadata: Metadata = { title: "Compras" };
export const dynamic = "force-dynamic";

export default async function ComprasPage() {
  const purchases = await getPurchases();
  const total = purchases.reduce((acc, p) => acc + Number(p.total), 0);

  return (
    <>
      <PageHeader
        title="Compras"
        subtitle="Gastos para produzir os doces"
        icon={<ShoppingCart />}
        action={<Modal variant="new" label="Nova compra" title="Registrar compra"><PurchaseForm /></Modal>}
      />
      <Card title="Histórico de compras" action={<span className="text-sm text-cacau-500">Total: <b className="text-cacau-900">{formatBRL(total)}</b></span>}>
        <SearchableTable
          head={["Data", "Descrição", "Qtd.", "Unit.", "Total", "Fornecedor", ""]}
          placeholder="Buscar compra…"
          rows={purchases.map((p) => ({
            key: p.id,
            search: `${formatDate(p.purchasedAt)} ${p.description ?? ""} ${formatQty(p.quantity)} ${formatBRL(p.unitPrice)} ${formatBRL(p.total)} ${p.supplier ?? ""}`,
            node: (
            <tr key={p.id}>
              <Td label="Data" className="whitespace-nowrap">{formatDate(p.purchasedAt)}</Td>
              <Td label="Descrição" className="font-medium">{p.description ?? <span className="text-cacau-500">—</span>}</Td>
              <Td label="Qtd." className="whitespace-nowrap">{formatQty(p.quantity)}{p.unit ? ` ${p.unit}` : ""}</Td>
              <Td label="Unit.">{formatBRL(p.unitPrice)}</Td>
              <Td label="Total" className="font-medium">{formatBRL(p.total)}</Td>
              <Td label="Fornecedor" className="text-cacau-500">{p.supplier ?? "—"}</Td>
              <RowActions>
                <Modal variant="edit" title="Editar compra"><PurchaseForm purchase={p} /></Modal>
                <DeleteButton action={deletePurchase.bind(null, p.id)} confirmText="Excluir esta compra?" />
              </RowActions>
            </tr>
            ),
          }))}
        />
      </Card>
    </>
  );
}
