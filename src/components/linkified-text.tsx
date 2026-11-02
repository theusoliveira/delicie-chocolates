import type { ReactNode } from "react";

const URL_PATTERN = /(https?:\/\/[^\s]+|www\.[^\s]+)/gi;
const TRAILING_PUNCTUATION = /[.,;:!?)\]}'"”’]+$/;

/** Rótulo curto para o link: "site.com/…" em vez da URL inteira */
function shortLabel(url: string) {
  try {
    const { hostname, pathname, search } = new URL(url);
    const host = hostname.replace(/^www\./, "");
    return pathname.length > 1 || search ? `${host}/…` : host;
  } catch {
    return url.length > 28 ? `${url.slice(0, 28)}…` : url;
  }
}

/**
 * Texto de uma linha só, com "…" no final quando passa do espaço disponível.
 * URLs viram links clicáveis (abrem em nova aba, ou no app, se instalado no celular).
 */
export function LinkifiedText({ text, className = "" }: { text: string; className?: string }) {
  const parts: ReactNode[] = [];
  let last = 0;

  for (const match of text.matchAll(URL_PATTERN)) {
    const start = match.index ?? 0;
    const raw = match[0];
    const url = raw.replace(TRAILING_PUNCTUATION, "");
    const href = /^https?:\/\//i.test(url) ? url : `https://${url}`;

    if (start > last) parts.push(text.slice(last, start));
    parts.push(
      <a
        key={start}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        title={href}
        className="font-medium text-rosa-600 underline decoration-rosa-300 underline-offset-2 hover:text-rosa-700"
      >
        {shortLabel(href)}
      </a>,
    );
    last = start + url.length; // a pontuação final volta como texto normal
  }
  if (last < text.length) parts.push(text.slice(last));

  return (
    <p title={text} className={`truncate ${className}`}>
      {parts}
    </p>
  );
}
