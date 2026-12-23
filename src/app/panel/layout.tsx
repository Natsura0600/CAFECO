import Link from "next/link";
import type { Metadata } from "next";
import { logoutAction } from "@/app/actions/auth";
import { Logo } from "@/components/logo";
import { PanelNav } from "@/components/panel-nav";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: { default: "Mi panel", template: "%s | Mi panel" }, robots: { index: false, follow: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const links = [
    { href: "/panel", label: "Resumen" },
    { href: "/panel/pedidos", label: "Pedidos" },
    { href: "/panel/carta", label: "Mi carta" },
    { href: "/panel/mesas", label: "Mesas y QR" },
    { href: "/panel/ajustes", label: "Ajustes" },
  ];
  return (
    <>
      <header className="no-print border-b border-line bg-paper">
        <div className="container-x flex flex-wrap items-center justify-between gap-3 py-3">
          <Link href="/panel" aria-label="Mi panel">
            <Logo />
          </Link>
          <div className="flex items-center gap-3">
            {user.role === "admin" && (
              <Link href="/admin" className="btn btn-ghost btn-sm">Admin</Link>
            )}
            <form action={logoutAction}>
              <button type="submit" className="btn btn-ghost btn-sm">Salir</button>
            </form>
          </div>
        </div>
        <div className="container-x pb-3">
          <PanelNav links={links} />
        </div>
      </header>
      <main id="contenido" className="container-x py-8">{children}</main>
    </>
  );
}
