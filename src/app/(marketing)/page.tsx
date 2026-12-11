import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { CobrosMock } from "@/components/phone-mock";
import { TrackedLink } from "@/components/tracked-link";
import { PLANS, SITE, formatArs } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: `${SITE.product} para inmobiliarias | ${SITE.brand}` },
  alternates: { canonical: "/" },
};

const STEPS = [
  { n: "1", title: "Cargá tus datos", text: "Propietarios, inquilinos y propiedades. Una sola vez, con lo mínimo." },
  { n: "2", title: "Creá el contrato", text: "Alquiler, vencimiento mensual y tipo de ajuste: ICL, IPC o porcentaje fijo." },
  { n: "3", title: "Cobrá y listo", text: "Registrás los pagos, emitís recibos y el sistema te avisa cuándo ajustar." },
];

const FEATURES = [
  { title: "Ajuste calculado", text: "Te sugiere el aumento por ICL, IPC o porcentaje fijo, con el detalle del cálculo. Vos lo confirmás o lo corregís." },
  { title: "Calendario de cobros", text: "Cada mes ves quién pagó, quién debe y quién vence pronto, con pagos parciales incluidos." },
  { title: "Recibos numerados", text: "Un recibo por cada pago, listo para imprimir o guardar como PDF, con el nombre de tu inmobiliaria." },
  { title: "Recordatorios a un toque", text: "Para los atrasados, el mensaje ya armado por WhatsApp o mail. Sin escribir uno por uno." },
  { title: "Avisos que no se te escapan", text: "Contratos que vencen en 90 días y ajustes que se vienen en los próximos 30." },
  { title: "Link para el propietario", text: "Cada propietario ve el estado de cobros de sus propiedades sin tener que pedírtelo." },
];

export default function HomePage() {
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "Organization", name: SITE.brand, url: SITE.url, email: SITE.email, telephone: `+${SITE.whatsappNumber}` },
    { "@context": "https://schema.org", "@type": "WebSite", name: SITE.brand, url: SITE.url, inLanguage: "es-AR" },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: `${SITE.product} by ${SITE.brand}`,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      offers: PLANS.map((p) => ({ "@type": "Offer", name: p.name, price: p.priceArs, priceCurrency: "ARS" })),
    },
  ];
  const cheapest = PLANS.find((p) => p.priceArs > 0)!;

  return (
    <>
      <JsonLd data={jsonLd} />

      <section className="container-x grid items-center gap-12 pb-16 pt-12 md:grid-cols-[1.15fr_0.85fr] md:pt-20">
        <div>
          <p className="eyebrow">Para inmobiliarias y administradores de alquileres</p>
          <h1 className="mt-4 text-4xl sm:text-5xl lg:text-6xl">Los alquileres de tu inmobiliaria, sin Excel ni cuadernos.</h1>
          <p className="mt-6 max-w-xl text-lg text-ink-2">
            Cargá tus contratos una vez. El sistema calcula los ajustes por ICL, IPC o porcentaje fijo, controla los cobros, arma los recibos y te avisa qué vence.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <TrackedLink href="/registro" event="cta_registro" eventProps={{ lugar: "hero" }} className="btn btn-primary">
              Crear mi cuenta gratis
            </TrackedLink>
            <Link href="/servicios" className="btn btn-ghost">Ver planes</Link>
          </div>
          <p className="mt-4 text-sm text-ink-2">{SITE.trialDays} días con todas las funciones. No pedimos tarjeta.</p>
        </div>
        <CobrosMock />
      </section>

      <section aria-labelledby="como" className="border-y border-line bg-cream-2 py-16">
        <div className="container-x">
          <h2 id="como" className="text-3xl sm:text-4xl">Así de simple</h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n} className="card">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink font-display text-lg font-semibold text-cream" aria-hidden="true">{s.n}</span>
                <h3 className="mt-4 text-xl">{s.title}</h3>
                <p className="mt-2 text-ink-2">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="funciones" className="container-x py-20">
        <h2 id="funciones" className="max-w-2xl text-3xl sm:text-4xl">Lo que necesitás para administrar alquileres</h2>
        <ul className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <li key={f.title} className="border-t-2 border-ink pt-4">
              <h3 className="text-xl">{f.title}</h3>
              <p className="mt-2 text-ink-2">{f.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="precios" className="container-x">
        <div className="card flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <h2 id="precios" className="text-2xl sm:text-3xl">Gratis para 1 contrato. Planes desde {formatArs(cheapest.priceArs * 100)} por mes.</h2>
            <p className="mt-2 max-w-xl text-ink-2">Pagás según la cantidad de contratos que administrás. Sin permanencia.</p>
          </div>
          <Link href="/servicios" className="btn btn-ghost shrink-0">Ver servicios y planes</Link>
        </div>
      </section>

      <section className="container-x py-20 text-center">
        <h2 className="mx-auto max-w-2xl text-3xl sm:text-4xl">Dejá de calcular ajustes a mano</h2>
        <p className="mx-auto mt-4 max-w-xl text-ink-2">Cargá tu primer contrato hoy y probalo {SITE.trialDays} días con todas las funciones.</p>
        <TrackedLink href="/registro" event="cta_registro" eventProps={{ lugar: "cierre" }} className="btn btn-primary mt-8">
          Crear mi cuenta gratis
        </TrackedLink>
      </section>
    </>
  );
}
