"use client";

import { createContext, startTransition, useActionState, useContext, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Loader2, Trash2 } from "lucide-react";
import { initialState, type ActionState } from "@/lib/types";
import { Dialog, useCloseOnSuccess } from "./modal";
import { useToast } from "./toast";

type FormAction = (state: ActionState, formData: FormData) => Promise<ActionState>;

const PendingContext = createContext(false);

/**
 * Formulário com feedback via useActionState (React 19).
 * Envia manualmente (onSubmit) em vez de usar `action=`: o React limpa todos os campos após uma
 * action de formulário, e o usuário perderia o que digitou quando a validação falha.
 */
export function ActionForm({ action, children, className }: { action: FormAction; children: ReactNode; className?: string }) {
  const [state, formAction, pending] = useActionState(action, initialState);
  useCloseOnSuccess(state);
  return (
    <PendingContext.Provider value={pending}>
      <form
        className={className}
        onSubmit={(e) => {
          e.preventDefault();
          if (pending) return; // evita envio duplicado (Enter repetido)
          const data = new FormData(e.currentTarget);
          startTransition(() => formAction(data));
        }}
      >
        {children}
        <FormMessage state={state} />
      </form>
    </PendingContext.Provider>
  );
}

export function FormMessage({ state }: { state: ActionState }) {
  if (!state.message) return null;
  return (
    <p role={state.ok ? "status" : "alert"} className={`col-span-full rounded-lg px-3 py-2 text-sm ${state.ok ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>
      {state.message}
    </p>
  );
}

export function SubmitButton({ children, className = "" }: { children: ReactNode; className?: string }) {
  const formPending = useFormStatus().pending;
  const pending = useContext(PendingContext) || formPending;
  return (
    <button
      type="submit"
      disabled={pending}
      className={`inline-flex items-center justify-center gap-2 rounded-lg bg-cacau-800 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-cacau-700 disabled:opacity-60 ${className}`}
    >
      {pending && <Loader2 className="size-4 animate-spin" />}
      {children}
    </button>
  );
}

/** Botão de excluir: sempre pede confirmação em um modal antes de executar a Server Action (já com o id vinculado) */
export function DeleteButton({ action, confirmText = "Excluir este registro?" }: { action: () => Promise<ActionState>; confirmText?: string }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const toast = useToast();
  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError("");
          setOpen(true);
        }}
        title="Excluir"
        aria-label="Excluir"
        className="rounded-md p-2.5 text-cacau-300 transition hover:bg-red-50 hover:text-red-600 md:p-1.5"
      >
        <Trash2 className="size-4" />
      </button>
      {open && (
        <Dialog title="Confirmar exclusão" onClose={() => setOpen(false)}>
          <form
            action={async () => {
              const result = await action();
              if (!result.ok) return setError(result.message);
              toast(result.message);
              setOpen(false);
            }}
            className="grid gap-5"
          >
            <p className="text-sm text-cacau-700">{confirmText}</p>
            {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => setOpen(false)} className="rounded-lg border border-cacau-200 px-4 py-2 text-sm font-medium text-cacau-700 hover:bg-cacau-50">
                Cancelar
              </button>
              <ConfirmSubmit />
            </div>
          </form>
        </Dialog>
      )}
    </>
  );
}

function ConfirmSubmit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60">
      {pending && <Loader2 className="size-4 animate-spin" />}
      Excluir
    </button>
  );
}
