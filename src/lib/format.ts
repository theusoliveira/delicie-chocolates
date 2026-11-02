const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export const formatBRL = (v: string | number | null | undefined) => brl.format(Number(v ?? 0));

export const formatDate = (iso: string) => {
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
};

/** Data de hoje no fuso de Brasília em YYYY-MM-DD */
export const todayISO = () => new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });

export const formatQty = (v: string | number) =>
  Number(v).toLocaleString("pt-BR", { maximumFractionDigits: 3 });

/** Converte "1.234,50" / "12,5" / "12.5" em string numérica */
export const parseDecimal = (v: unknown) => {
  if (typeof v !== "string") return v;
  const s = v.trim();
  return s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : s;
};
