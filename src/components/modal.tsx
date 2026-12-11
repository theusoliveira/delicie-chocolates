"use client";

import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Pencil, Plus, X } from "lucide-react";
import type { ActionState } from "@/lib/types";
import { useToast } from "./toast";

const CloseContext = createContext<(() => void) | null>(null);

/** Ao concluir com sucesso: avisa com um toast e fecha o modal atual (se houver) */
export function useCloseOnSuccess(state: ActionState) {
  const close = useContext(CloseContext);
  const toast = useToast();
  useEffect(() => {
    if (!state.ok) return;
    if (state.message) toast(state.message);
    close?.();
  }, [state, close, toast]);
}

type DialogProps = { title: string; onClose: () => void; children: ReactNode; size?: "md" | "lg" };

/** Diálogo nativo (<dialog>): foco preso, Esc fecha e fundo escurecido */
export function Dialog({ title, onClose, children, size = "md" }: DialogProps) {
  const titleId = useId();
  const pressedOnBackdrop = useRef(false);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  return (
    <dialog
      ref={(el) => {
        if (el && !el.open) {
          el.showModal();
          // foco no primeiro campo (em vez do botão "Fechar")
          el.querySelector<HTMLElement>("input:not([type=hidden]), select, textarea")?.focus();
        }
      }}
      aria-labelledby={titleId}
      onClose={onClose}
      // só fecha se o clique começou E terminou no fundo (selecionar texto e soltar fora não perde o formulário)
      onMouseDown={(e) => {
        pressedOnBackdrop.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (pressedOnBackdrop.current && e.target === e.currentTarget) onClose();
      }}
      className={`m-auto max-h-[92dvh] w-[calc(100%-1rem)] overflow-y-auto overscroll-contain rounded-2xl bg-white p-0 text-cacau-900 shadow-xl backdrop:bg-cacau-900/60 ${
        size === "lg" ? "max-w-2xl" : "max-w-md"
      }`}
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-cacau-100 bg-white px-4 py-3 sm:px-5 sm:py-4">
        <h2 id={titleId} className="font-display text-lg font-semibold text-cacau-800">{title}</h2>
        <button type="button" onClick={onClose} aria-label="Fechar" className="rounded-md p-2 text-cacau-500 hover:bg-cacau-50 hover:text-cacau-700">
          <X className="size-5" />
        </button>
      </div>
      <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-5">{children}</div>
    </dialog>
  );
}

type ModalProps = {
  title: string;
  /** "new" = botão de cadastro; "edit" = ícone de lápis na linha da tabela */
  variant: "new" | "edit";
  label?: string;
  size?: "md" | "lg";
  children: ReactNode;
};

/** Botão que abre um formulário em modal. O conteúdo só é montado enquanto aberto (campos sempre começam limpos). */
export function Modal({ title, variant, label, size, children }: ModalProps) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      {variant === "new" ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-cacau-800 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-cacau-700"
        >
          <Plus className="size-4" />
          {label ?? "Novo"}
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          title="Editar"
          aria-label="Editar"
          className="rounded-md p-2.5 text-cacau-300 transition hover:bg-rosa-50 hover:text-rosa-600 md:p-1.5"
        >
          <Pencil className="size-4" />
        </button>
      )}
      {open && (
        <Dialog title={title} onClose={close} size={size}>
          <CloseContext.Provider value={close}>{children}</CloseContext.Provider>
        </Dialog>
      )}
    </>
  );
}
