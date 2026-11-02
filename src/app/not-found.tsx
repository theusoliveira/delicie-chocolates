import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-content-center px-4 text-center">
      <p className="text-5xl">🍬</p>
      <h1 className="mt-4 font-display text-2xl font-semibold">Página não encontrada</h1>
      <Link href="/" className="mt-4 inline-block text-rosa-600 underline">Voltar ao início</Link>
    </div>
  );
}
