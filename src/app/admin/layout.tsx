import Link from "next/link";
import type { Metadata } from "next";
import { logoutAction } from "@/app/actions/auth";
import { Logo } from "@/components/logo";
import { PanelNav } from "@/components/panel-nav";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: { default: "Administración", template: "%s | Admin" }, robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <>
      <header className="border-b-2 border-ink bg-paper">
        <div className="container-x flex flex-wrap items-center justify-between gap-3 py-3">
          <Link href="/admin" aria-label="Administración">
            <Logo />
          </Link>
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-ink px-3 py-1 text-xs font-bold uppercase tracking-wide text-cream">Admin</span>
            <Link href="/panel" className="btn btn-ghost btn-sm">Mi panel</Link>
            <form action={logoutAction}>
              <button type="submit" className="btn btn-ghost btn-sm">Salir</button>
            </form>
          </div>
        </div>
        <div className="container-x pb-3">
          <PanelNav
            links={[
              { href: "/admin", label: "Cuentas" },
              { href: "/admin/indices", label: "Índices" },
              { href: "/admin/mensajes", label: "Mensajes" },
            ]}
          />
        </div>
      </header>
      <main id="contenido" className="container-x py-8">{children}</main>
    </>
  );
}
