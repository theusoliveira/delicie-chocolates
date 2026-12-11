import type { Metadata } from "next";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = { title: "Entrar" };

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-[max(2.5rem,env(safe-area-inset-top))]">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-rosa-300 text-3xl">🍫</span>
          <div>
            <h1 className="font-display text-2xl font-semibold text-cacau-900">Deliciê</h1>
            <p className="text-xs tracking-[0.25em] text-rosa-600 uppercase">Chocolates</p>
          </div>
        </div>
        <div className="rounded-2xl border border-cacau-100 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-cacau-800">Entrar</h2>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
