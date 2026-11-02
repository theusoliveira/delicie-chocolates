"use server";

import { eq } from "drizzle-orm";
import { db } from "@/db";
import { purchases } from "@/db/schema";
import { runAction } from "@/lib/action-utils";
import { firstError, purchaseSchema } from "@/lib/validation";
import type { ActionState } from "@/lib/types";

function toRow(data: ReturnType<typeof purchaseSchema.parse>) {
  const { quantity, unitPrice, ...rest } = data;
  return { ...rest, quantity: quantity.toFixed(3), unitPrice: unitPrice.toFixed(2), total: (quantity * unitPrice).toFixed(2) };
}

export async function createPurchase(_: ActionState, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const parsed = purchaseSchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) return { ok: false, message: firstError(parsed.error) };
    await db().insert(purchases).values(toRow(parsed.data));
    return { ok: true, message: "Compra registrada!" };
  });
}

export async function updatePurchase(id: string, _: ActionState, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const parsed = purchaseSchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) return { ok: false, message: firstError(parsed.error) };
    await db().update(purchases).set(toRow(parsed.data)).where(eq(purchases.id, id));
    return { ok: true, message: "Compra atualizada!" };
  }, id);
}

export async function deletePurchase(id: string): Promise<ActionState> {
  return runAction(async () => {
    await db().delete(purchases).where(eq(purchases.id, id));
    return { ok: true, message: "Compra excluída." };
  }, id);
}
