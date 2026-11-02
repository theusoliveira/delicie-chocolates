import "server-only";

// Limite de tentativas em memória. Em serverless cada instância tem seu contador,
// então é uma barreira de melhor esforço (contra força bruta simples), não um bloqueio absoluto.
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 5;
const MAX_KEYS = 1000;

const failures = new Map<string, { count: number; resetAt: number }>();

function entry(key: string, now: number) {
  const e = failures.get(key);
  if (e && e.resetAt > now) return e;
  failures.delete(key);
  return null;
}

/** Segundos restantes de bloqueio (0 = liberado) */
export function lockedFor(key: string) {
  const now = Date.now();
  const e = entry(key, now);
  return e && e.count >= MAX_FAILURES ? Math.ceil((e.resetAt - now) / 1000) : 0;
}

export function registerFailure(key: string) {
  const now = Date.now();
  if (failures.size >= MAX_KEYS) failures.clear(); // evita crescer sem limite
  const e = entry(key, now) ?? { count: 0, resetAt: now + WINDOW_MS };
  e.count += 1;
  failures.set(key, e);
}

export function clearFailures(key: string) {
  failures.delete(key);
}
