"use client";

import { useState, type ComponentProps } from "react";
import { Input } from "./ui";

/** "1234" → "12,34"; "123456" → "1.234,56" (digita-se da direita para a esquerda, como em apps de banco) */
export function maskMoney(raw: string) {
  const digits = raw.replace(/\D/g, "").replace(/^0+/, "").slice(0, 12);
  if (!digits) return "";
  return (Number(digits) / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

type Props = Omit<ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "type"> & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
};

/** Campo de dinheiro com máscara. O valor enviado é "1.234,56" (sem "R$"), que o servidor já sabe interpretar. */
export function MoneyInput({ value, defaultValue = "", onValueChange, className = "", ...rest }: Props) {
  const [inner, setInner] = useState(() => maskMoney(defaultValue));
  const shown = value !== undefined ? maskMoney(value) : inner;

  return (
    <div className="relative">
      <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-cacau-500">R$</span>
      <Input
        {...rest}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={shown}
        placeholder={rest.placeholder ?? "0,00"}
        onChange={(e) => {
          const masked = maskMoney(e.target.value);
          setInner(masked);
          onValueChange?.(masked);
        }}
        className={`pl-9 ${className}`}
      />
    </div>
  );
}
