import Link from "next/link";
import { SITE } from "@/lib/site";
import { Logo } from "@/components/logo";
import { CookieSettingsButton } from "@/components/consent";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t-2 border-ink bg-ink text-cream">
      <div className="container-x grid gap-10 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="[&_svg_rect]:fill-cream [&_svg_circle]:stroke-ink">
            <Logo />
          </div>
          <p className="mt-4 max-w-sm text-sm text-cream/80">
            CO Café es la rama de {SITE.brand} para cafeterías: carta con QR y pedidos en tu panel.
          </p>
        </div>
        <nav aria-label="Secciones">
          <h2 className="font-sans text-sm font-bold uppercase tracking-widest text-cream/70">Sitio</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/servicios" className="hover:underline">Servicios y planes</Link></li>
            <li><Link href="/demo" className="hover:underline">Carta de ejemplo</Link></li>
            <li><Link href="/contacto" className="hover:underline">Contacto</Link></li>
            <li><Link href="/ingresar" className="hover:underline">Ingresar</Link></li>
          </ul>
        </nav>
        <div>
          <h2 className="font-sans text-sm font-bold uppercase tracking-widest text-cream/70">Contacto</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li><a href={`tel:+${SITE.whatsappNumber}`} className="hover:underline">{SITE.whatsappDisplay}</a></li>
            <li><a href={`mailto:${SITE.email}`} className="hover:underline">{SITE.email}</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-cream/20">
        <div className="container-x flex flex-col gap-3 py-5 text-xs text-cream/75 md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} {SITE.brand}. Datos fiscales: [CUIT y razón social a completar].
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            <li><Link href="/legal/aviso-legal" className="hover:underline">Aviso legal</Link></li>
            <li><Link href="/legal/privacidad" className="hover:underline">Privacidad</Link></li>
            <li><Link href="/legal/cookies" className="hover:underline">Cookies</Link></li>
            <li><Link href="/legal/terminos" className="hover:underline">Términos y condiciones</Link></li>
            <li><CookieSettingsButton className="hover:underline" /></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
