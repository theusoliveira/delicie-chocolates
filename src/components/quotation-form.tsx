"use client";

import { useState } from "react";
import { createQuotation, updateQuotation } from "@/actions/quotations";
import { ActionForm, SubmitButton } from "./forms";
import { Field, Input, Select, Textarea } from "./ui";
import { MoneyInput } from "./money-input";

type Product = { id: string; name: string; unit: string };
export type QuotationData = {
  id: string;
  itemType: "produto" | "insumo";
  productId: string | null;
  itemName: string;
  price: string;
  quotedAt: string;
  supplier: string | null;
  notes: string | null;
};

export function QuotationForm({ products, today, quotation }: { products: Product[]; today: string; quotation?: QuotationData }) {
  const [type, setType] = useState<"insumo" | "produto">(quotation?.itemType ?? "insumo");

  return (
    <ActionForm action={quotation ? updateQuotation.bind(null, quotation.id) : createQuotation} className="grid gap-4">
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-cacau-50 p-1">
        {(["insumo", "produto"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setType(t)}
            className={`rounded-lg py-1.5 text-sm font-medium capitalize transition ${type === t ? "bg-white text-cacau-900 shadow-sm" : "text-cacau-500"}`}
          >
            {t}
          </button>
        ))}
      </div>
      <input type="hidden" name="itemType" value={type} />
      {type === "insumo" ? (
        <Field label="Insumo">
          <Input name="itemName" defaultValue={quotation?.itemType === "insumo" ? quotation.itemName : ""} placeholder="Ex.: Chocolate meio amargo" required />
        </Field>
      ) : (
        <Field label="Produto">
          <Select name="itemId" required defaultValue={quotation?.productId ?? ""}>
            <option value="" disabled>Selecione…</option>
            {products.map((i) => (
              <option key={i.id} value={i.id}>{i.name} ({i.unit})</option>
            ))}
          </Select>
        </Field>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Preço (R$)">
          <MoneyInput name="price" defaultValue={quotation ? Number(quotation.price).toFixed(2).replace(".", ",") : ""} placeholder="0,00" required />
        </Field>
        <Field label="Data"><Input name="quotedAt" type="date" defaultValue={quotation?.quotedAt ?? today} required /></Field>
      </div>
      <Field label="Fornecedor / Origem"><Input name="supplier" defaultValue={quotation?.supplier ?? ""} placeholder="Ex.: Atacadão, iFood, concorrente…" /></Field>
      <Field label="Observações"><Textarea name="notes" defaultValue={quotation?.notes ?? ""} /></Field>
      <SubmitButton>{quotation ? "Salvar alterações" : "Registrar cotação"}</SubmitButton>
    </ActionForm>
  );
}
