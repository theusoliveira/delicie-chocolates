"use client";

import { useDeferredValue, useMemo, useState, type ReactNode } from "react";
import { Search, X } from "lucide-react";
import { inputClass, Table } from "./ui";

export type TableRow = {
  key: string;
  /** Texto pesquisável da linha (nomes, datas e valores já formatados) */
  search: string;
  /** A própria <tr> */
  node: ReactNode;
};

const normalize = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** Tabela com busca instantânea (sem acentos, sem diferenciar maiúsculas) em todas as colunas */
export function SearchableTable({ head, rows, placeholder = "Buscar…" }: { head: string[]; rows: TableRow[]; placeholder?: string }) {
  const [query, setQuery] = useState("");
  const deferred = useDeferredValue(query);
  // o texto de cada linha é normalizado uma vez, não a cada tecla
  const indexed = useMemo(() => rows.map((r) => ({ row: r, text: normalize(r.search) })), [rows]);
  const visible = useMemo(() => {
    const terms = normalize(deferred).split(/\s+/).filter(Boolean);
    return terms.length ? indexed.filter((i) => terms.every((t) => i.text.includes(t))).map((i) => i.row) : rows;
  }, [deferred, indexed, rows]);

  return (
    <div>
      {rows.length > 0 && (
        <div className="relative mb-4">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-cacau-300" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            aria-label="Buscar na tabela"
            className={`${inputClass} pr-9 pl-9 [&::-webkit-search-cancel-button]:hidden`}
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} aria-label="Limpar busca" className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1 text-cacau-500 hover:text-cacau-700">
              <X className="size-4" />
            </button>
          )}
        </div>
      )}
      <Table head={head} empty={rows.length === 0}>
        {visible.map((r) => r.node)}
      </Table>
      {rows.length > 0 && visible.length === 0 && (
        <p className="py-10 text-center text-sm text-cacau-500">Nenhum resultado para “{query}”.</p>
      )}
    </div>
  );
}
