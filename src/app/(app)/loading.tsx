export default function Loading() {
  return (
    <div className="animate-pulse" role="status" aria-label="Carregando">
      <div className="mb-8 flex items-center gap-4">
        <div className="size-12 rounded-2xl bg-cacau-100" />
        <div className="space-y-2">
          <div className="h-7 w-48 rounded-lg bg-cacau-100" />
          <div className="h-4 w-64 rounded-lg bg-cacau-100" />
        </div>
      </div>
      <div className="space-y-3 rounded-2xl border border-cacau-100 bg-white p-6">
        <div className="h-10 rounded-lg bg-cacau-100" />
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="h-12 rounded-lg bg-cacau-50" />
        ))}
      </div>
    </div>
  );
}
