"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="contenido" className="container-x flex min-h-dvh flex-col items-center justify-center text-center">
      <p className="eyebrow">Algo salió mal</p>
      <h1 className="mt-3 text-4xl">No pudimos cargar esta página</h1>
      <p className="mt-4 max-w-md text-ink-2">Fue un problema nuestro, no tuyo. Probá de nuevo y, si sigue pasando, escribinos.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" className="btn btn-primary" onClick={reset}>Reintentar</button>
        <Link href="/contacto" className="btn btn-ghost">Contacto</Link>
      </div>
    </main>
  );
}
