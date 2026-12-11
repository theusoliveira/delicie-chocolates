import type { Metadata } from "next";
import { ClipboardList } from "lucide-react";
import { deleteQuotation } from "@/actions/quotations";
import { DeleteButton } from "@/components/forms";
import { LinkifiedText } from "@/components/linkified-text";
import { Modal } from "@/components/modal";
import { QuotationForm } from "@/components/quotation-form";
import { SearchableTable } from "@/components/searchable-table";
import { Badge, Card, PageHeader, RowActions, Td } from "@/components/ui";
import { getProducts, getQuotations } from "@/lib/queries";
import { formatBRL, formatDate, todayISO } from "@/lib/format";

export const metadata: Metadata = { title: "Cotações" };
export const dynamic = "force-dynamic";

export default async function CotacoesPage() {
  const [products, quotes] = await Promise.all([getProducts(), getQuotations()]);
  const list = products.map(({ id, name, unit }) => ({ id, name, unit }));
  const today = todayISO();

  return (
    <>
      <PageHeader
        title="Cotações"
        subtitle="Histórico de preços de produtos e insumos"
        icon={<ClipboardList />}
        action={<Modal variant="new" label="Nova cotação" title="Nova cotação"><QuotationForm products={list} today={today} /></Modal>}
      />
      <Card title="Histórico de preços">
        <SearchableTable
          head={["Data", "Item", "Tipo", "Preço", "Variação", "Fornecedor", ""]}
          placeholder="Buscar cotação…"
          rows={quotes.map((q) => ({
            key: q.id,
            search: `${formatDate(q.quotedAt)} ${q.itemName} ${q.itemType} ${formatBRL(q.price)} ${q.supplier ?? ""} ${q.notes ?? ""}`,
            node: (
            <tr key={q.id}>
              <Td label="Data" className="whitespace-nowrap">{formatDate(q.quotedAt)}</Td>
              <Td>
                <p className="font-medium">{q.itemName}</p>
                {q.notes && <LinkifiedText text={q.notes} className="max-w-[16rem] text-xs text-cacau-500" />}
              </Td>
              <Td label="Tipo"><Badge tone={q.itemType === "produto" ? "rosa" : "neutral"}>{q.itemType}</Badge></Td>
              <Td label="Preço" className="font-medium">{formatBRL(q.price)}</Td>
              <Td label="Variação">
                {q.variation === null ? (
                  <span className="text-cacau-500">—</span>
                ) : (
                  <Badge tone={q.variation > 0 ? "danger" : q.variation < 0 ? "success" : "neutral"}>
                    {q.variation > 0 ? "▲" : q.variation < 0 ? "▼" : "="} {Math.abs(q.variation).toFixed(1)}%
                  </Badge>
                )}
              </Td>
              <Td label="Fornecedor" className="text-cacau-500">{q.supplier ?? "—"}</Td>
              <RowActions>
                <Modal variant="edit" title="Editar cotação">
                  <QuotationForm products={list} today={today} quotation={q} />
                </Modal>
                <DeleteButton action={deleteQuotation.bind(null, q.id)} confirmText="Excluir esta cotação?" />
              </RowActions>
            </tr>
            ),
          }))}
        />
      </Card>
    </>
  );
}
