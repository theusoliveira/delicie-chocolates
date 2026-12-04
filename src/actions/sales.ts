"use server";

import { eq } from "drizzle-orm";
import { db } from "@/db";
import { saleItems, sales } from "@/db/schema";
import { runAction } from "@/lib/action-utils";
import { firstError, saleSchema } from "@/lib/validation";
import type { ActionState } from "@/lib/types";

function parseSale(formData: FormData) {
  let items: unknown = [];
  try {
    items = JSON.parse(String(formData.get("items") ?? "[]"));
  } catch {
    return { error: "Itens inválidos" } as const;
  }
  const parsed = saleSchema.safeParse({
    customer: formData.get("customer") ?? undefined,
    notes: formData.get("notes") ?? undefined,
    soldAt: formData.get("soldAt"),
    paymentMethod: formData.get("paymentMethod") ?? undefined,
    deliveryDate: formData.get("deliveryDate") ?? undefined,
    paid: formData.get("paid") === "on",
    items,
  });
  if (!parsed.success) return { error: firstError(parsed.error) } as const;
  const { items: list, ...sale } = parsed.data;
  // soma em centavos para não acumular erro de ponto flutuante
  const cents = list.reduce((acc, i) => acc + i.quantity * Math.round(i.unitPrice * 100), 0);
  return { error: undefined, sale: { ...sale, total: (cents / 100).toFixed(2) }, list } as const;
}

const itemRows = (saleId: string, list: { productId: string; quantity: number; unitPrice: number }[]) =>
  list.map((i) => ({ saleId, productId: i.productId, quantity: i.quantity, unitPrice: i.unitPrice.toFixed(2) }));

export async function createSale(_: ActionState, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const r = parseSale(formData);
    if (r.error !== undefined) return { ok: false, message: r.error };
    const saleId = crypto.randomUUID();
    // batch = transação única no Neon (venda + itens)
    await db().batch([db().insert(sales).values({ id: saleId, ...r.sale }), db().insert(saleItems).values(itemRows(saleId, r.list))]);
    return { ok: true, message: "Venda registrada! 🍫" };
  });
}

export async function updateSale(id: string, _: ActionState, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const r = parseSale(formData);
    if (r.error !== undefined) return { ok: false, message: r.error };
    await db().batch([
      db().update(sales).set(r.sale).where(eq(sales.id, id)),
      db().delete(saleItems).where(eq(saleItems.saleId, id)),
      db().insert(saleItems).values(itemRows(id, r.list)),
    ]);
    return { ok: true, message: "Venda atualizada!" };
  }, id);
}

/** Define explicitamente o status de pagamento (não "inverte"), então cliques repetidos nunca desincronizam */
export async function setSalePaid(id: string, paid: boolean): Promise<ActionState> {
  return runAction(async () => {
    await db().update(sales).set({ paid }).where(eq(sales.id, id));
    return { ok: true, message: paid ? "Venda marcada como paga." : "Venda marcada como não paga." };
  }, id);
}

export async function deleteSale(id: string): Promise<ActionState> {
  return runAction(async () => {
    await db().delete(sales).where(eq(sales.id, id));
    return { ok: true, message: "Venda excluída." };
  }, id);
}
