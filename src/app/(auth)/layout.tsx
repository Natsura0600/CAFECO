import Link from "next/link";
import type { Metadata } from "next";
import { Logo } from "@/components/logo";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main id="contenido" className="container-x flex min-h-dvh flex-col items-center justify-center py-10">
      <Link href="/" aria-label="CO Soluciones - Inicio" className="mb-8">
        <Logo />
      </Link>
      <div className="w-full max-w-md">{children}</div>
    </main>
  );
}
