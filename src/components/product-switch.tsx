"use client";

import { useOptimistic, useState, useTransition } from "react";
import { setProductActive } from "@/actions/products";
import { useToast } from "./toast";

/** Switch ativo/inativo: muda na hora (otimista) e grava via Server Action; se falhar, volta e avisa */
export function ProductSwitch({ id, active, name }: { id: string; active: boolean; name: string }) {
  const [optimistic, setOptimistic] = useOptimistic(active);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const toast = useToast();

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2">
        <button
          type="button"
          role="switch"
          aria-checked={optimistic}
          aria-label={`${optimistic ? "Inativar" : "Ativar"} ${name}`}
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              const next = !optimistic;
              setOptimistic(next);
              const result = await setProductActive(id, next);
              if (result.ok) {
                setError("");
                toast(result.message);
              } else {
                setError(result.message);
              }
            })
          }
          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:opacity-70 ${
            optimistic ? "bg-emerald-500" : "bg-cacau-200"
          }`}
        >
          <span className={`inline-block size-5 rounded-full bg-white shadow transition-transform ${optimistic ? "translate-x-5.5" : "translate-x-0.5"}`} />
        </button>
        <span className="text-xs text-cacau-500">{optimistic ? "Ativo" : "Inativo"}</span>
      </div>
      {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
