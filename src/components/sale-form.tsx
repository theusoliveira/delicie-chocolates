"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { createSale, updateSale } from "@/actions/sales";
import { formatBRL, parseDecimal } from "@/lib/format";
import { paymentMethods } from "@/lib/constants";
import { ActionForm, SubmitButton } from "./forms";
import { Field, Input, Select, Textarea } from "./ui";
import { MoneyInput } from "./money-input";

type Product = { id: string; name: string; price: string; unit: string };
type Row = { key: number; productId: string; quantity: string; unitPrice: string };
export type SaleData = {
  id: string;
  customer: string | null;
  soldAt: string;
  paymentMethod: string | null;
  deliveryDate: string | null;
  paid: boolean;
  notes: string | null;
  items: { productId: string; quantity: number; unitPrice: string }[];
};

const priceText = (v: string | number) => Number(v).toFixed(2).replace(".", ",");
const newRow = (): Row => ({ key: Date.now() + Math.random(), productId: "", quantity: "1", unitPrice: "" });

export function SaleForm({ products, today, sale }: { products: Product[]; today: string; sale?: SaleData }) {
  const [rows, setRows] = useState<Row[]>(() =>
    sale?.items.length
      ? sale.items.map((i) => ({ key: Math.random(), productId: i.productId, quantity: String(i.quantity), unitPrice: priceText(i.unitPrice) }))
      : [newRow()],
  );

  const update = (key: number, patch: Partial<Row>) =>
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));

  const total = rows.reduce((acc, r) => acc + (Number(r.quantity) || 0) * (Number(parseDecimal(r.unitPrice)) || 0), 0);
  const payload = JSON.stringify(rows.map(({ productId, quantity, unitPrice }) => ({ productId, quantity, unitPrice })));

  if (products.length === 0) {
    return <p className="text-sm text-cacau-500">Cadastre produtos ativos no menu <b>Produtos</b> para registrar vendas.</p>;
  }

  return (
    <ActionForm action={sale ? updateSale.bind(null, sale.id) : createSale} className="grid gap-4">
      <input type="hidden" name="items" value={payload} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Cliente"><Input name="customer" defaultValue={sale?.customer ?? ""} placeholder="Ex.: Maria (opcional)" /></Field>
        <Field label="Data da venda"><Input name="soldAt" type="date" defaultValue={sale?.soldAt ?? today} required /></Field>
        <Field label="Método de pagamento">
          <Select name="paymentMethod" defaultValue={sale?.paymentMethod ?? ""} required>
            <option value="" disabled>Selecione…</option>
            {paymentMethods.map((m) => <option key={m} value={m}>{m}</option>)}
          </Select>
        </Field>
        <Field label="Data da entrega"><Input name="deliveryDate" type="date" defaultValue={sale?.deliveryDate ?? ""} /></Field>
      </div>

      <div className="grid gap-2">
        <span className="text-xs font-medium uppercase tracking-wide text-cacau-500">Itens</span>
        {rows.map((r) => (
          <div key={r.key} className="grid grid-cols-[5rem_minmax(0,1fr)_auto] items-center gap-2 rounded-xl border border-cacau-100 p-2 sm:grid-cols-[minmax(0,1fr)_5rem_7rem_auto] sm:border-0 sm:p-0">
            <Select
              value={r.productId}
              onChange={(e) => {
                const p = products.find((x) => x.id === e.target.value);
                update(r.key, { productId: e.target.value, unitPrice: p ? priceText(p.price) : "" });
              }}
              aria-label="Produto"
              className="col-span-3 sm:col-span-1"
            >
              <option value="">Selecione…</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.name} — {formatBRL(p.price)}/{p.unit}</option>
              ))}
            </Select>
            <Input type="number" min={1} step={1} value={r.quantity} onChange={(e) => update(r.key, { quantity: e.target.value })} aria-label="Quantidade" />
            <MoneyInput value={r.unitPrice} onValueChange={(v) => update(r.key, { unitPrice: v })} aria-label="Preço unitário" />
            <button
              type="button"
              onClick={() => setRows((rs) => (rs.length > 1 ? rs.filter((x) => x.key !== r.key) : rs))}
              className="rounded-md p-2 text-cacau-300 hover:bg-cacau-50 hover:text-cacau-700"
              aria-label="Remover item"
            >
              <X className="size-4" />
            </button>
          </div>
        ))}
        <button type="button" onClick={() => setRows((rs) => [...rs, newRow()])} className="inline-flex w-fit items-center gap-1 text-sm font-medium text-rosa-600 hover:text-rosa-700">
          <Plus className="size-4" /> Adicionar item
        </button>
      </div>

      <label className="flex w-fit cursor-pointer items-center gap-2 text-sm text-cacau-800">
        <input type="checkbox" name="paid" defaultChecked={sale?.paid ?? false} className="size-4 accent-rosa-600" />
        Venda paga
      </label>

      <Field label="Observações"><Textarea name="notes" defaultValue={sale?.notes ?? ""} placeholder="Encomenda, recado…" /></Field>

      <div className="flex items-center justify-between rounded-xl bg-rosa-50 px-4 py-3">
        <span className="text-sm text-cacau-600">Total da venda</span>
        <span className="font-display text-2xl font-semibold text-cacau-900">{formatBRL(total)}</span>
      </div>
      <SubmitButton>{sale ? "Salvar alterações" : "Registrar venda"}</SubmitButton>
    </ActionForm>
  );
}
