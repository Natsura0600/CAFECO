import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { TrackedAnchor } from "@/components/tracked-link";
import { SITE, whatsappLink } from "@/lib/site";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = {
  title: "Contacto",
  description: `Escribinos por WhatsApp (${SITE.whatsappDisplay}), por email o con el formulario. Te ayudamos a empezar con la gestión de tus alquileres.`,
  alternates: { canonical: "/contacto" },
};

export default function ContactoPage() {
  return (
    <section className="container-x grid gap-12 py-12 md:grid-cols-2 md:py-16">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          name: `Contacto ${SITE.brand}`,
          url: `${SITE.url}/contacto`,
          mainEntity: { "@type": "Organization", name: SITE.brand, email: SITE.email, telephone: `+${SITE.whatsappNumber}` },
        }}
      />
      <div>
        <p className="eyebrow">Contacto</p>
        <h1 className="mt-3 text-4xl sm:text-5xl">Hablemos de tus alquileres</h1>
        <p className="mt-5 text-lg text-ink-2">
          Contanos cuántos contratos administrás y cómo trabajás hoy. Te respondemos lo antes posible.
        </p>
        <ul className="mt-8 space-y-5">
          <li>
            <p className="font-semibold">WhatsApp</p>
            <TrackedAnchor
              href={whatsappLink("Hola CO Soluciones! Quiero consultar por Gestión de Alquileres.")}
              target="_blank"
              rel="noopener noreferrer"
              event="click_whatsapp"
              eventProps={{ lugar: "contacto" }}
              className="text-lg underline underline-offset-4"
            >
              {SITE.whatsappDisplay}
            </TrackedAnchor>
          </li>
          <li>
            <p className="font-semibold">Teléfono</p>
            <a href={`tel:+${SITE.whatsappNumber}`} className="text-lg underline underline-offset-4">{SITE.whatsappDisplay}</a>
          </li>
          <li>
            <p className="font-semibold">Email</p>
            <a href={`mailto:${SITE.email}`} className="text-lg underline underline-offset-4">{SITE.email}</a>
          </li>
        </ul>
      </div>
      <ContactForm />
    </section>
  );
}
