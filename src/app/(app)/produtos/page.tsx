import type { Metadata } from "next";
import { Package } from "lucide-react";
import { deleteProduct } from "@/actions/products";
import { ProductSwitch } from "@/components/product-switch";
import { DeleteButton } from "@/components/forms";
import { ProductForm } from "@/components/entity-forms";
import { LinkifiedText } from "@/components/linkified-text";
import { Modal } from "@/components/modal";
import { SearchableTable } from "@/components/searchable-table";
import { Card, PageHeader, RowActions, Td } from "@/components/ui";
import { getProducts } from "@/lib/queries";
import { formatBRL } from "@/lib/format";

export const metadata: Metadata = { title: "Produtos" };
export const dynamic = "force-dynamic";

export default async function ProdutosPage() {
  const products = await getProducts();
  return (
    <>
      <PageHeader
        title="Produtos"
        subtitle="O que a Deliciê vende"
        icon={<Package />}
        action={<Modal variant="new" label="Novo produto" title="Novo produto"><ProductForm /></Modal>}
      />
      <Card title={`Catálogo (${products.length})`}>
        <SearchableTable
          head={["Produto", "Preço", "Status", ""]}
          placeholder="Buscar produto…"
          rows={products.map((p) => ({
            key: p.id,
            search: `${p.name} ${p.description ?? ""} ${formatBRL(p.price)} ${p.unit} ${p.active ? "ativo" : "inativo"}`,
            node: (
            <tr key={p.id} className={p.active ? "" : "opacity-50"}>
              <Td>
                <p className="font-medium">{p.name}</p>
                {p.description && <LinkifiedText text={p.description} className="max-w-[16rem] text-xs text-cacau-500" />}
              </Td>
              <Td label="Preço" className="whitespace-nowrap">{formatBRL(p.price)} <span className="text-cacau-500">/{p.unit}</span></Td>
              <Td label="Status">
                <ProductSwitch id={p.id} active={p.active} name={p.name} />
              </Td>
              <RowActions>
                <Modal variant="edit" title="Editar produto"><ProductForm product={p} /></Modal>
                <DeleteButton action={deleteProduct.bind(null, p.id)} confirmText={`Excluir “${p.name}”? Se já tiver vendas, será apenas desativado.`} />
              </RowActions>
            </tr>
            ),
          }))}
        />
      </Card>
    </>
  );
}
