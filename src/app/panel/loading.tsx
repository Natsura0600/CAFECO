export default function Loading() {
  return (
    <div role="status" aria-live="polite" className="space-y-4">
      <span className="sr-only">Cargando…</span>
      <div className="h-8 w-56 animate-pulse rounded bg-cream-2" />
      <div className="h-40 animate-pulse rounded-2xl bg-cream-2" />
      <div className="h-40 animate-pulse rounded-2xl bg-cream-2" />
    </div>
  );
}
