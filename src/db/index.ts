import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import * as schema from "./schema";

let instance: NeonHttpDatabase<typeof schema> | null = null;

/** Conexão lazy: só exige DATABASE_URL quando a primeira query roda. */
export function db() {
  if (!instance) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL não configurada. Veja o arquivo .env.example.");
    instance = drizzle(neon(url), { schema });
  }
  return instance;
}
