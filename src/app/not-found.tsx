import Link from "next/link";
import type { Metadata } from "next";
import { Logo } from "@/components/logo";

export const metadata: Metadata = { title: "Página no encontrada", robots: { index: false } };

export default function NotFound() {
  return (
    <main id="contenido" className="container-x flex min-h-dvh flex-col items-center justify-center text-center">
      <Logo />
      <p className="eyebrow mt-10">Error 404</p>
      <h1 className="mt-3 text-4xl sm:text-5xl">Esta página no está en la carta</h1>
      <p className="mt-4 max-w-md text-ink-2">El link que seguiste no existe o cambió de lugar. Volvé al inicio y encontrá lo que buscabas.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-primary">Volver al inicio</Link>
        <Link href="/contacto" className="btn btn-ghost">Contacto</Link>
      </div>
    </main>
  );
}
