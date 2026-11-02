import { createProduct, updateProduct } from "@/actions/products";
import { createPurchase, updatePurchase } from "@/actions/purchases";
import { ActionForm, SubmitButton } from "./forms";
import { Field, Input, Textarea } from "./ui";
import { MoneyInput } from "./money-input";
import { todayISO } from "@/lib/format";

const money = (v: string | number) => Number(v).toFixed(2).replace(".", ",");

export function ProductForm({ product }: { product?: { id: string; name: string; description: string | null; price: string; unit: string } }) {
  return (
    <ActionForm action={product ? updateProduct.bind(null, product.id) : createProduct} className="grid gap-4">
      <Field label="Nome"><Input name="name" defaultValue={product?.name} placeholder="Ex.: Brigadeiro gourmet" required /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Preço (R$)"><MoneyInput name="price" defaultValue={product ? money(product.price) : ""} placeholder="0,00" required /></Field>
        <Field label="Unidade"><Input name="unit" defaultValue={product?.unit ?? "un"} required /></Field>
      </div>
      <Field label="Descrição"><Textarea name="description" defaultValue={product?.description ?? ""} placeholder="Sabor, tamanho, ingredientes…" /></Field>
      <SubmitButton>{product ? "Salvar alterações" : "Cadastrar produto"}</SubmitButton>
    </ActionForm>
  );
}

type PurchaseData = { id: string; description: string | null; quantity: string; unitPrice: string; supplier: string | null; purchasedAt: string };

export function PurchaseForm({ purchase }: { purchase?: PurchaseData }) {
  return (
    <ActionForm action={purchase ? updatePurchase.bind(null, purchase.id) : createPurchase} className="grid gap-4">
      <Field label="Descrição"><Input name="description" defaultValue={purchase?.description ?? ""} placeholder="Ex.: Chocolate meio amargo 5kg" /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Quantidade"><Input name="quantity" inputMode="decimal" defaultValue={purchase ? String(Number(purchase.quantity)).replace(".", ",") : ""} placeholder="1" required /></Field>
        <Field label="Preço unit. (R$)"><MoneyInput name="unitPrice" defaultValue={purchase ? money(purchase.unitPrice) : ""} placeholder="0,00" required /></Field>
      </div>
      <Field label="Fornecedor"><Input name="supplier" defaultValue={purchase?.supplier ?? ""} placeholder="Ex.: Atacadão" /></Field>
      <Field label="Data"><Input name="purchasedAt" type="date" defaultValue={purchase?.purchasedAt ?? todayISO()} required /></Field>
      <SubmitButton>{purchase ? "Salvar alterações" : "Registrar compra"}</SubmitButton>
    </ActionForm>
  );
}
