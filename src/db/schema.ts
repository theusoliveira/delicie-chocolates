import { relations } from "drizzle-orm";
import { boolean, date, index, integer, numeric, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const itemTypeEnum = pgEnum("item_type", ["produto", "insumo"]);

/** Produtos que a Deliciê vende (ex.: brigadeiro, trufa, caixa presente) */
export const products = pgTable("products", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  description: text("description"),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  unit: text("unit").notNull().default("un"),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Legado: insumos não são mais cadastrados pela interface; mantida para preservar o histórico antigo */
export const supplies = pgTable("supplies", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  unit: text("unit").notNull().default("kg"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const purchases = pgTable("purchases", {
  id: uuid("id").primaryKey().defaultRandom(),
  supplyId: uuid("supply_id").references(() => supplies.id, { onDelete: "set null" }),
  description: text("description"),
  quantity: numeric("quantity", { precision: 12, scale: 3 }).notNull(),
  unitPrice: numeric("unit_price", { precision: 10, scale: 2 }).notNull(),
  total: numeric("total", { precision: 12, scale: 2 }).notNull(),
  supplier: text("supplier"),
  purchasedAt: date("purchased_at", { mode: "string" }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("purchases_purchased_at_idx").on(t.purchasedAt)]);

export const sales = pgTable("sales", {
  id: uuid("id").primaryKey().defaultRandom(),
  customer: text("customer"),
  soldAt: date("sold_at", { mode: "string" }).notNull(),
  total: numeric("total", { precision: 12, scale: 2 }).notNull(),
  notes: text("notes"),
  paymentMethod: text("payment_method"),
  deliveryDate: date("delivery_date", { mode: "string" }),
  // default true: vendas antigas (anteriores a este campo) continuam contabilizadas; o formulário define o valor das novas
  paid: boolean("paid").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("sales_sold_at_idx").on(t.soldAt)]);

export const saleItems = pgTable("sale_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  saleId: uuid("sale_id").notNull().references(() => sales.id, { onDelete: "cascade" }),
  productId: uuid("product_id").notNull().references(() => products.id, { onDelete: "restrict" }),
  quantity: integer("quantity").notNull(),
  unitPrice: numeric("unit_price", { precision: 10, scale: 2 }).notNull(),
}, (t) => [index("sale_items_sale_id_idx").on(t.saleId), index("sale_items_product_id_idx").on(t.productId)]);

/** Histórico de preços de produtos e insumos */
export const quotations = pgTable("quotations", {
  id: uuid("id").primaryKey().defaultRandom(),
  itemType: itemTypeEnum("item_type").notNull(),
  productId: uuid("product_id").references(() => products.id, { onDelete: "cascade" }),
  supplyId: uuid("supply_id").references(() => supplies.id, { onDelete: "cascade" }),
  itemName: text("item_name"),
  supplier: text("supplier"),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  quotedAt: date("quoted_at", { mode: "string" }).notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("quotations_quoted_at_idx").on(t.quotedAt)]);

export const salesRelations = relations(sales, ({ many }) => ({ items: many(saleItems) }));
export const saleItemsRelations = relations(saleItems, ({ one }) => ({
  sale: one(sales, { fields: [saleItems.saleId], references: [sales.id] }),
  product: one(products, { fields: [saleItems.productId], references: [products.id] }),
}));
