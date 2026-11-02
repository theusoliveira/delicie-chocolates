import "server-only";
import { revalidatePath } from "next/cache";
import { requireAuth } from "./auth";
import { idSchema } from "./validation";
import type { ActionState } from "./types";

const GENERIC_ERROR = "Não foi possível concluir a operação. Tente novamente.";

/**
 * Envolve uma Server Action: exige login, valida o id (quando houver),
 * converte falhas de banco em mensagem amigável e revalida as páginas.
 */
export async function runAction(fn: () => Promise<ActionState>, id?: string): Promise<ActionState> {
  await requireAuth(); // fora do try: o redirect de não autenticado não pode ser engolido
  if (id !== undefined && !idSchema.safeParse(id).success) return { ok: false, message: "Registro inválido." };
  try {
    const result = await fn();
    if (result.ok) revalidatePath("/", "layout");
    return result;
  } catch (error) {
    console.error("[action]", error);
    return { ok: false, message: GENERIC_ERROR };
  }
}
