"use client";

import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  // não exibe error.message: pode conter detalhes internos (banco, caminhos)
  return (
    <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-800 sm:p-8">
      <h2 className="font-display text-xl font-semibold">Ops, algo deu errado 🍫💔</h2>
      <p className="mt-2 text-sm">Não foi possível carregar esta página. Verifique sua conexão e tente novamente.</p>
      {error.digest && <p className="mt-1 text-xs text-red-600">Código: {error.digest}</p>}
      <button onClick={reset} className="mt-4 rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800">
        Tentar novamente
      </button>
    </div>
  );
}
