"use server";

import { eq } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";
import { runAction } from "@/lib/action-utils";
import { firstError, productSchema } from "@/lib/validation";
import type { ActionState } from "@/lib/types";

export async function createProduct(_: ActionState, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const parsed = productSchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) return { ok: false, message: firstError(parsed.error) };
    const { price, ...rest } = parsed.data;
    await db().insert(products).values({ ...rest, price: price.toFixed(2) });
    return { ok: true, message: `Produto “${rest.name}” cadastrado!` };
  });
}

export async function updateProduct(id: string, _: ActionState, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const parsed = productSchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) return { ok: false, message: firstError(parsed.error) };
    const { price, ...rest } = parsed.data;
    await db().update(products).set({ ...rest, price: price.toFixed(2) }).where(eq(products.id, id));
    return { ok: true, message: "Produto atualizado!" };
  }, id);
}

/** Define explicitamente o status (e não "inverte"), então cliques repetidos nunca desincronizam */
export async function setProductActive(id: string, active: boolean): Promise<ActionState> {
  return runAction(async () => {
    await db().update(products).set({ active }).where(eq(products.id, id));
    return { ok: true, message: active ? "Produto ativado." : "Produto inativado." };
  }, id);
}

export async function deleteProduct(id: string): Promise<ActionState> {
  return runAction(async () => {
    try {
      await db().delete(products).where(eq(products.id, id));
      return { ok: true, message: "Produto excluído." };
    } catch {
      // produto já usado em vendas: apenas inativa para preservar o histórico
      await db().update(products).set({ active: false }).where(eq(products.id, id));
      return { ok: true, message: "O produto já tem vendas, então foi apenas inativado." };
    }
  }, id);
}
