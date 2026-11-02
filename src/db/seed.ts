import "dotenv/config";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { products, quotations } from "./schema";

const d = drizzle(neon(process.env.DATABASE_URL!));
const today = new Date().toISOString().slice(0, 10);

async function main() {
  const prods = await d.insert(products).values([
    { name: "Brigadeiro gourmet", price: "4.50", unit: "un", description: "Chocolate belga 50%" },
    { name: "Trufa de maracujá", price: "6.00", unit: "un" },
    { name: "Caixa presente (12 un)", price: "55.00", unit: "cx" },
  ]).returning();
  await d.insert(quotations).values([
    { itemType: "insumo", itemName: "Chocolate meio amargo", supplier: "Atacadão", price: "62.90", quotedAt: today },
    { itemType: "insumo", itemName: "Leite condensado", supplier: "Atacadão", price: "6.49", quotedAt: today },
    { itemType: "produto", productId: prods[0].id, supplier: "Preço de venda", price: "4.50", quotedAt: today },
  ]);
  console.log("Seed concluído ✔");
}
main().catch((e) => { console.error(e); process.exit(1); });
