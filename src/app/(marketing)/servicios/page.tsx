import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { Reveal } from "@/components/reveal";
import { TrackedAnchor, TrackedLink } from "@/components/tracked-link";
import { FAQ } from "@/lib/faq";
import { PLANS, SITE, formatArs, whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Servicios y planes",
  description: `Planes de ${SITE.product} para inmobiliarias: gratis para 1 contrato y desde ${formatArs(PLANS[1].priceArs * 100)} por mes. Probalo ${SITE.trialDays} días con todas las funciones.`,
  alternates: { canonical: "/servicios" },
};

const EXTRAS = [
  { title: "Carga inicial de tus contratos", text: "Nos pasás tu listado (Excel, fotos o PDF) y lo dejamos cargado. Incluida en el plan Estudio." },
  { title: "Índices siempre al día", text: "Nosotros cargamos el ICL y el IPC oficiales para que el cálculo sugerido esté listo cuando lo necesites." },
  { title: "Soporte por WhatsApp", text: "Resolvemos tus dudas por el mismo canal que ya usás todos los días." },
];

export default function ServiciosPage() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: SITE.product,
      provider: { "@type": "Organization", name: SITE.brand },
      areaServed: "AR",
      offers: PLANS.map((p) => ({ "@type": "Offer", name: p.name, price: p.priceArs, priceCurrency: "ARS" })),
    },
  ];

  return (
    <>
      <JsonLd data={jsonLd} />
      <section className="container-x pb-8 pt-12 md:pt-16">
        <p className="eyebrow">Servicios y planes</p>
        <h1 className="mt-3 max-w-3xl text-4xl sm:text-5xl">Elegí el plan según tus contratos</h1>
        <p className="mt-5 max-w-2xl text-lg text-ink-2">
          Pagás según la cantidad de contratos vigentes. Todas las cuentas nuevas empiezan con {SITE.trialDays} días de prueba con todas las funciones. Precios en pesos argentinos, por mes.
        </p>
        <p className="draft-banner mt-6 max-w-2xl">
          <strong>Precios a revisar:</strong> los valores son de ejemplo hasta que se confirmen.
        </p>
      </section>

      <section aria-label="Planes" className="container-x py-8">
        <ul className="grid gap-6 lg:grid-cols-4">
          {PLANS.map((p, i) => (
            <Reveal as="li" key={p.id} delay={i * 90} className="flex">
            <div className={`card lift flex w-full flex-col !rounded-[2rem] ${p.highlighted ? "!border-2 !border-ink bg-paper" : ""}`}>
              {p.highlighted && <p className="eyebrow mb-2 text-ink">Más elegido</p>}
              <h2 className="text-2xl">{p.name}</h2>
              <p className="mt-1 text-ink-2">{p.blurb}</p>
              <p className="mt-5">
                <span className="font-display text-4xl font-semibold tabular-nums">{p.priceArs === 0 ? "Gratis" : formatArs(p.priceArs * 100)}</span>
                {p.priceArs > 0 && <span className="text-ink-2"> /mes</span>}
              </p>
              <ul className="mt-6 flex-1 space-y-2.5">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2.5">
                    <span aria-hidden="true" className="font-bold">✓</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <TrackedLink
                href={`/registro?plan=${p.id}`}
                event="elegir_plan"
                eventProps={{ plan: p.id }}
                className={`btn mt-8 ${p.highlighted ? "btn-primary" : "btn-ghost"}`}
                aria-label={`Elegir el plan ${p.name} y crear mi cuenta`}
              >
                {p.priceArs === 0 ? "Empezar gratis" : `Empezar con ${p.name}`}
              </TrackedLink>
            </div>
            </Reveal>
          ))}
        </ul>
        <p className="mt-6 text-sm text-ink-2">
          ¿Administrás más de 150 contratos o tenés un pedido especial?{" "}
          <TrackedAnchor
            href={whatsappLink("Hola CO Soluciones! Tengo un pedido especial para Gestión de Alquileres.")}
            target="_blank"
            rel="noopener noreferrer"
            event="click_whatsapp"
            eventProps={{ lugar: "servicios" }}
            className="font-semibold text-ink underline underline-offset-2"
          >
            Escribinos por WhatsApp
          </TrackedAnchor>
          .
        </p>
      </section>

      <section aria-labelledby="extras" className="border-y border-line bg-cream-2 py-16">
        <div className="container-x">
          <h2 id="extras" className="text-3xl">Además del sistema, te damos una mano</h2>
          <ul className="mt-8 grid gap-6 md:grid-cols-3">
            {EXTRAS.map((e) => (
              <li key={e.title} className="card">
                <h3 className="text-xl">{e.title}</h3>
                <p className="mt-2 text-ink-2">{e.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="faq" className="container-x py-16">
        <h2 id="faq" className="text-3xl">Preguntas frecuentes</h2>
        <dl className="mt-8 grid max-w-3xl gap-6">
          {FAQ.map((f) => (
            <div key={f.q} className="border-b border-line pb-6">
              <dt className="font-display text-xl font-semibold">{f.q}</dt>
              <dd className="mt-2 text-ink-2">{f.a}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
