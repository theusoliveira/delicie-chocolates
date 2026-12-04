import "server-only";
import { cache } from "react";
import { and, asc, desc, eq, gte, inArray, lte, sql } from "drizzle-orm";
import { db } from "@/db";
import { products, purchases, quotations, saleItems, sales, supplies } from "@/db/schema";

export const getProducts = cache(() => db().select().from(products).orderBy(asc(products.name)));

export const getPurchases = cache(() =>
  db()
    .select({
      id: purchases.id,
      quantity: purchases.quantity,
      unitPrice: purchases.unitPrice,
      total: purchases.total,
      supplier: purchases.supplier,
      purchasedAt: purchases.purchasedAt,
      description: sql<string | null>`coalesce(${purchases.description}, ${supplies.name})`,
      unit: supplies.unit,
    })
    .from(purchases)
    .leftJoin(supplies, eq(purchases.supplyId, supplies.id))
    .orderBy(desc(purchases.purchasedAt), desc(purchases.createdAt))
    .limit(100),
);

export const getSales = cache(async () => {
  const rows = await db().select().from(sales).orderBy(desc(sales.soldAt), desc(sales.createdAt)).limit(100);
  if (rows.length === 0) return [];
  const items = await db()
    .select({
      saleId: saleItems.saleId,
      productId: saleItems.productId,
      quantity: saleItems.quantity,
      unitPrice: saleItems.unitPrice,
      productName: products.name,
    })
    .from(saleItems)
    .innerJoin(products, eq(saleItems.productId, products.id))
    .where(inArray(saleItems.saleId, rows.map((r) => r.id)));
  return rows.map((s) => ({ ...s, items: items.filter((i) => i.saleId === s.id) }));
});

export const getQuotations = cache(async () => {
  const rows = await db()
    .select({
      id: quotations.id,
      itemType: quotations.itemType,
      productId: quotations.productId,
      supplyId: quotations.supplyId,
      itemName: quotations.itemName,
      supplier: quotations.supplier,
      price: quotations.price,
      quotedAt: quotations.quotedAt,
      notes: quotations.notes,
      createdAt: quotations.createdAt,
      productName: products.name,
      supplyName: supplies.name,
    })
    .from(quotations)
    .leftJoin(products, eq(quotations.productId, products.id))
    .leftJoin(supplies, eq(quotations.supplyId, supplies.id))
    .orderBy(asc(quotations.quotedAt), asc(quotations.createdAt));

  // calcula variação em relação à cotação anterior do mesmo item
  const last = new Map<string, number>();
  const withVariation = rows.map((r) => {
    const key = r.productId ?? (r.itemName ?? r.supplyName ?? "").trim().toLowerCase();
    const prev = last.get(key);
    const price = Number(r.price);
    last.set(key, price);
    return {
      ...r,
      itemName: r.productName ?? r.itemName ?? r.supplyName ?? "—",
      variation: prev ? ((price - prev) / prev) * 100 : null,
    };
  });
  return withVariation.reverse();
});

/** Períodos pré-definidos do dashboard (fuso de Brasília). O primeiro é o padrão. */
export function presetRanges() {
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
  const [y, m] = today.split("-").map(Number);
  const iso = (d: Date) => d.toISOString().slice(0, 10);
  return [
    { key: "3m", label: "Últimos 3 meses", start: iso(new Date(Date.UTC(y, m - 3, 1))), end: today },
    { key: "mes", label: "Este mês", start: iso(new Date(Date.UTC(y, m - 1, 1))), end: today },
    { key: "mes-passado", label: "Mês passado", start: iso(new Date(Date.UTC(y, m - 2, 1))), end: iso(new Date(Date.UTC(y, m - 1, 0))) },
    { key: "ano", label: "Este ano", start: `${y}-01-01`, end: today },
  ];
}

/** Dashboard no período [start, end] (datas inclusivas). Só vendas pagas entram na contabilidade. */
export const getDashboard = cache(async (start: string, end: string) => {
  const paidSales = and(eq(sales.paid, true), gte(sales.soldAt, start), lte(sales.soldAt, end));
  const [[salesMonth], [purchasesMonth], [counts], topProducts] = await Promise.all([
    db()
      .select({ total: sql<string>`coalesce(sum(${sales.total}), 0)`, count: sql<number>`count(*)::int` })
      .from(sales)
      .where(paidSales),
    db()
      .select({ total: sql<string>`coalesce(sum(${purchases.total}), 0)` })
      .from(purchases)
      .where(and(gte(purchases.purchasedAt, start), lte(purchases.purchasedAt, end))),
    db()
      .select({ products: sql<number>`count(*)::int` })
      .from(products)
      .where(eq(products.active, true)),
    db()
      .select({
        name: products.name,
        qty: sql<number>`sum(${saleItems.quantity})::int`,
        revenue: sql<string>`sum(${saleItems.quantity} * ${saleItems.unitPrice})`,
      })
      .from(saleItems)
      .innerJoin(sales, eq(saleItems.saleId, sales.id))
      .innerJoin(products, eq(saleItems.productId, products.id))
      .where(paidSales)
      .groupBy(products.id, products.name)
      .orderBy(desc(sql`sum(${saleItems.quantity})`))
      .limit(5),
  ]);

  const revenue = Number(salesMonth.total);
  const cost = Number(purchasesMonth.total);
  return {
    revenue,
    cost,
    profit: revenue - cost,
    salesCount: salesMonth.count,
    productsCount: counts.products,
    topProducts,
  };
});
