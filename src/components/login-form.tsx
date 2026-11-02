"use client";

import { useState } from "react";
import { login } from "@/actions/auth";
import { ActionForm, SubmitButton } from "./forms";
import { Field, Input } from "./ui";

export function LoginForm() {
  // controlado: o React 19 limpa campos não controlados após o envio, e o e-mail deve sobreviver a um erro
  const [email, setEmail] = useState("");
  return (
    <ActionForm action={login} className="grid gap-4">
      <Field label="E-mail">
        <Input name="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" placeholder="voce@email.com" required autoFocus />
      </Field>
      <Field label="Senha">
        <Input name="password" type="password" autoComplete="current-password" required />
      </Field>
      <SubmitButton>Entrar</SubmitButton>
    </ActionForm>
  );
}
