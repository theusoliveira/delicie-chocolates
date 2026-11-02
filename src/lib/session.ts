// Sessão por cookie assinado (HMAC-SHA256 via Web Crypto — funciona no proxy e nas Server Actions)

export const SESSION_COOKIE = "delicie_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 dias

const enc = new TextEncoder();

const toBase64Url = (buf: ArrayBuffer) =>
  btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

async function hmac(payload: string, secret: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return toBase64Url(await crypto.subtle.sign("HMAC", key, enc.encode(payload)));
}

async function sha256(value: string) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(value)));
}

/** Comparação em tempo constante (compara os hashes, então o tamanho do texto não vaza) */
export async function safeEqual(a: string, b: string) {
  const [ha, hb] = await Promise.all([sha256(a), sha256(b)]);
  let diff = 0;
  for (let i = 0; i < ha.length; i++) diff |= ha[i] ^ hb[i];
  return diff === 0;
}

export async function createSessionToken() {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET não configurada.");
  const exp = String(Math.floor(Date.now() / 1000) + SESSION_MAX_AGE);
  return `${exp}.${await hmac(exp, secret)}`;
}

export async function verifySessionToken(token: string | undefined) {
  const secret = process.env.AUTH_SECRET;
  if (!token || !secret) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig) return false;
  if (!(await safeEqual(sig, await hmac(exp, secret)))) return false;
  return Number(exp) > Date.now() / 1000;
}
