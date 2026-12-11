import Link from "next/link";
import { getUser } from "@/lib/auth";
import { Logo } from "@/components/logo";
import { MobileNav } from "@/components/mobile-nav";
import { TrackedLink } from "@/components/tracked-link";

const LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/servicios", label: "Servicios" },
  { href: "/contacto", label: "Contacto" },
];

export async function SiteHeader() {
  const user = await getUser();
  return (
    <header className="relative z-30 border-b border-line bg-cream/95">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Link href="/" aria-label={`${"CO Soluciones"} - Inicio`}>
          <Logo />
        </Link>
        <nav aria-label="Principal" className="hidden items-center gap-7 md:flex">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="font-medium hover:underline underline-offset-4">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {user ? (
            <Link href="/panel" className="btn btn-primary btn-sm">
              Mi panel
            </Link>
          ) : (
            <>
              <Link href="/ingresar" className="hidden font-medium hover:underline underline-offset-4 sm:inline">
                Ingresar
              </Link>
              <TrackedLink href="/registro" event="cta_registro" eventProps={{ lugar: "header" }} className="btn btn-primary btn-sm hidden whitespace-nowrap sm:inline-flex">
                Crear mi cuenta gratis
              </TrackedLink>
            </>
          )}
          <MobileNav links={user ? LINKS : [...LINKS, { href: "/ingresar", label: "Ingresar" }, { href: "/registro", label: "Crear mi cuenta gratis" }]} />
        </div>
      </div>
    </header>
  );
}
