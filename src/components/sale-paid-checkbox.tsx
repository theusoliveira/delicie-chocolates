"use client";

import { useOptimistic, useState, useTransition } from "react";
import { setSalePaid } from "@/actions/sales";
import { useToast } from "./toast";

/** Checkbox "pago" na lista: muda na hora (otimista) e grava via Server Action; se falhar, volta e avisa */
export function SalePaidCheckbox({ id, paid }: { id: string; paid: boolean }) {
  const [optimistic, setOptimistic] = useOptimistic(paid);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const toast = useToast();

  return (
    <div className="flex flex-col gap-1">
      <label className="flex cursor-pointer items-center gap-2 text-xs text-cacau-600">
        <input
          type="checkbox"
          checked={optimistic}
          disabled={pending}
          aria-label={optimistic ? "Marcar como não paga" : "Marcar como paga"}
          className="size-4 accent-emerald-600"
          onChange={(e) =>
            startTransition(async () => {
              const next = e.target.checked;
              setOptimistic(next);
              const result = await setSalePaid(id, next);
              if (result.ok) {
                setError("");
                toast(result.message);
              } else {
                setError(result.message);
              }
            })
          }
        />
        {optimistic ? "Pago" : "Pendente"}
      </label>
      {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
