import { z } from "zod";
import { paymentMethods } from "./constants";
import { parseDecimal } from "./format";

// Limites alinhados às colunas numeric do banco (evitam overflow e valores absurdos)
const MAX_PRICE = 100_000;
const MAX_QTY = 10_000;
const MAX_ITEMS = 30;

const decimal = (label: string, max: number) =>
  z.preprocess(
    parseDecimal,
    z.coerce.number({ error: `${label} inválido` }).positive(`${label} deve ser maior que zero`).max(max, `${label} muito alto`),
  );
const price = (label: string) => decimal(label, MAX_PRICE);

const optionalText = z.string().trim().max(500, "Texto muito longo (máx. 500 caracteres)").optional().transform((v) => (v ? v : null));
const requiredName = (message: string) => z.string().trim().min(2, message).max(120, "Nome muito longo (máx. 120 caracteres)");

/** YYYY-MM-DD que realmente existe no calendário (rejeita 2026-02-31) */
const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida")
  .refine((v) => new Date(`${v}T00:00:00Z`).toISOString().slice(0, 10) === v, "Data inválida");

const optionalDate = z
  .union([isoDate, z.literal("")])
  .optional()
  .transform((v) => (v ? v : null));

export const idSchema = z.uuid("Registro inválido");

export const productSchema = z.object({
  name: requiredName("Informe o nome do produto"),
  description: optionalText,
  price: price("Preço"),
  unit: z.string().trim().min(1, "Informe a unidade").max(20, "Unidade muito longa"),
});

export const purchaseSchema = z.object({
  description: optionalText,
  quantity: decimal("Quantidade", MAX_QTY),
  unitPrice: price("Preço unitário"),
  supplier: optionalText,
  purchasedAt: isoDate,
});

export const saleSchema = z
  .object({
    customer: optionalText,
    notes: optionalText,
    soldAt: isoDate,
    paymentMethod: z.enum(paymentMethods, { error: "Selecione o método de pagamento" }),
    deliveryDate: optionalDate,
    paid: z.boolean(),
    items: z
      .array(
        z.object({
          productId: z.uuid("Selecione o produto em todos os itens"),
          quantity: z.coerce.number().int("Quantidade deve ser inteira").positive("Quantidade inválida").max(MAX_QTY, "Quantidade muito alta"),
          unitPrice: price("Preço"),
        }),
      )
      .min(1, "Adicione ao menos um item")
      .max(MAX_ITEMS, `Máximo de ${MAX_ITEMS} itens por venda`),
  })
  .refine((v) => !v.deliveryDate || v.deliveryDate >= v.soldAt, {
    path: ["deliveryDate"],
    message: "A entrega não pode ser antes da data da venda",
  });

const quotationBase = z.object({
  supplier: optionalText,
  price: price("Preço"),
  quotedAt: isoDate,
  notes: optionalText,
});

export const quotationSchema = z.discriminatedUnion("itemType", [
  quotationBase.extend({ itemType: z.literal("produto"), itemId: z.uuid("Selecione o produto") }),
  quotationBase.extend({ itemType: z.literal("insumo"), itemName: requiredName("Informe o nome do insumo") }),
]);

export const firstError = (e: z.ZodError) => e.issues[0]?.message ?? "Dados inválidos";
