"use server";

import { eq } from "drizzle-orm";
import { db } from "@/db";
import { quotations } from "@/db/schema";
import { runAction } from "@/lib/action-utils";
import { firstError, quotationSchema } from "@/lib/validation";
import type { ActionState } from "@/lib/types";

function toRow(data: ReturnType<typeof quotationSchema.parse>) {
  const item =
    data.itemType === "produto"
      ? { productId: data.itemId, itemName: null }
      : { productId: null, itemName: data.itemName };
  return {
    itemType: data.itemType,
    supplier: data.supplier,
    quotedAt: data.quotedAt,
    notes: data.notes,
    supplyId: null,
    price: data.price.toFixed(2),
    ...item,
  };
}

export async function createQuotation(_: ActionState, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const parsed = quotationSchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) return { ok: false, message: firstError(parsed.error) };
    await db().insert(quotations).values(toRow(parsed.data));
    return { ok: true, message: "Cotação registrada!" };
  });
}

export async function updateQuotation(id: string, _: ActionState, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const parsed = quotationSchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) return { ok: false, message: firstError(parsed.error) };
    await db().update(quotations).set(toRow(parsed.data)).where(eq(quotations.id, id));
    return { ok: true, message: "Cotação atualizada!" };
  }, id);
}

export async function deleteQuotation(id: string): Promise<ActionState> {
  return runAction(async () => {
    await db().delete(quotations).where(eq(quotations.id, id));
    return { ok: true, message: "Cotação excluída." };
  }, id);
}
