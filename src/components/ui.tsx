import type { ComponentProps, ReactNode } from "react";

export const inputClass =
  "w-full rounded-lg border border-cacau-200 bg-white px-3 py-2 text-base text-cacau-900 sm:text-sm placeholder:text-cacau-300 outline-none transition focus:border-rosa-400 focus:ring-2 focus:ring-rosa-200 disabled:opacity-60";

export function PageHeader({ title, subtitle, icon, action }: { title: string; subtitle?: string; icon?: ReactNode; action?: ReactNode }) {
  return (
    <header className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-3 sm:mb-8 sm:gap-x-4">
      {icon && <div className="grid size-10 shrink-0 place-items-center rounded-2xl bg-rosa-100 text-rosa-600 sm:size-12">{icon}</div>}
      <div className="min-w-[10rem] flex-1">
        <h1 className="font-display text-2xl font-semibold text-cacau-900 sm:text-3xl">{title}</h1>
        {subtitle && <p className="text-sm text-cacau-500">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  );
}

export function Card({ title, children, className = "", action }: { title?: string; children: ReactNode; className?: string; action?: ReactNode }) {
  return (
    <section className={`min-w-0 rounded-2xl border border-cacau-100 bg-white p-4 shadow-sm sm:p-6 ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          {title && <h2 className="font-display text-lg font-semibold text-cacau-800">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Field({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      <span className="text-xs font-medium uppercase tracking-wide text-cacau-500">{label}</span>
      {children}
    </label>
  );
}

export const Input = (props: ComponentProps<"input">) => <input {...props} className={`${inputClass} ${props.className ?? ""}`} />;
export const Select = (props: ComponentProps<"select">) => <select {...props} className={`${inputClass} ${props.className ?? ""}`} />;
export const Textarea = (props: ComponentProps<"textarea">) => <textarea rows={2} {...props} className={`${inputClass} ${props.className ?? ""}`} />;

export function Table({ head, children, empty }: { head: string[]; children: ReactNode; empty?: boolean }) {
  return (
    <div className="overflow-x-auto">
      <table className="rtable w-full text-sm">
        <thead>
          <tr className="border-b border-cacau-100 text-left text-xs uppercase tracking-wide text-cacau-500">
            {head.map((h) => (
              <th key={h} className="px-3 py-2 font-medium">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-cacau-50">{children}</tbody>
      </table>
      {empty && <p className="py-10 text-center text-sm text-cacau-500">Nada cadastrado ainda.</p>}
    </div>
  );
}

/** `label` aparece ao lado do valor quando a tabela vira lista de cartões (telas estreitas) */
export const Td = ({ children, className = "", label }: { children: ReactNode; className?: string; label?: string }) => (
  <td data-label={label} className={`px-3 py-2.5 text-cacau-800 ${className}`}>{children}</td>
);

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "success" | "danger" | "rosa" }) {
  const tones = {
    neutral: "bg-cacau-100 text-cacau-700",
    success: "bg-emerald-100 text-emerald-700",
    danger: "bg-red-100 text-red-700",
    rosa: "bg-rosa-100 text-rosa-700",
  };
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>;
}

/** Editar + excluir lado a lado na última coluna da tabela */
export const RowActions = ({ children }: { children: ReactNode }) => (
  <td className="row-actions px-3 py-2.5"><div className="flex items-center justify-end gap-1 md:gap-0.5">{children}</div></td>
);
