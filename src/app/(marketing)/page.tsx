import type { Metadata } from "next";
import Link from "next/link";
import { CountUp } from "@/components/count-up";
import { JsonLd } from "@/components/json-ld";
import { Parallax } from "@/components/parallax";
import { PhoneFrame, ScreenCarta } from "@/components/app-screens";
import { Reveal } from "@/components/reveal";
import { StepsShowcase } from "@/components/steps-showcase";
import { TrackedLink } from "@/components/tracked-link";
import { PLANS, SITE, formatArs } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: `${SITE.product}: carta con QR y pedidos en tu panel para cafeterías | ${SITE.brand}` },
  alternates: { canonical: "/" },
};

const WORDS = ["Carta con QR", "Precios al instante", "Agotado en un toque", "Pedidos en tu panel", "Un QR por mesa", "Sin reimprimir", "Sin app para tus clientes", "Hecho para cafeterías"];

export default function HomePage() {
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "Organization", name: SITE.brand, url: SITE.url, email: SITE.email, telephone: `+${SITE.whatsappNumber}` },
    { "@context": "https://schema.org", "@type": "WebSite", name: SITE.product, url: SITE.url, inLanguage: "es-AR" },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: `${SITE.product} by ${SITE.brand}`,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      offers: PLANS.map((p) => ({ "@type": "Offer", name: p.name, price: p.priceArs, priceCurrency: "ARS" })),
    },
  ];

  return (
    <>
      <JsonLd data={jsonLd} />

      {/* HERO */}
      <section className="container-x relative pb-10 pt-6 md:pt-10">
        <div className="grid items-center gap-10 lg:grid-cols-[1.25fr_0.75fr]">
          <div>
            <p className="rise eyebrow" style={{ animationDelay: "0.05s" }}>Una rama de {SITE.brand} para cafeterías</p>
            <h1 className="mt-5 text-[2.5rem] leading-[1.06] sm:text-5xl lg:text-[3.9rem]">
              <span className="rise block font-light" style={{ animationDelay: "0.15s" }}>Tu carta siempre al día,</span>
              <span className="rise block font-semibold" style={{ animationDelay: "0.3s" }}>los pedidos en tu panel.</span>
            </h1>
            <p className="rise mt-7 max-w-xl text-lg text-ink-2 sm:text-xl" style={{ animationDelay: "0.5s" }}>
              Cambiás un precio y se actualiza en todas las mesas. Tus clientes escanean el QR, arman el pedido y a vos te aparece en el panel <strong className="text-ink">con el número de mesa ya cargado</strong>.
            </p>
            <div className="rise mt-9 flex flex-wrap items-center gap-3" style={{ animationDelay: "0.65s" }}>
              <TrackedLink href="/registro" event="cta_registro" eventProps={{ lugar: "hero" }} className="btn btn-primary">
                Crear mi carta gratis
              </TrackedLink>
              <Link href="/demo" className="btn btn-ghost">Probar la carta de ejemplo</Link>
            </div>
          </div>

          <div className="rise relative mx-auto w-full max-w-sm pb-4 lg:max-w-none" style={{ animationDelay: "0.4s" }}>
            <Parallax speed={0.05}>
              <PhoneFrame className="rotate-[2.5deg]">
                <ScreenCarta />
              </PhoneFrame>
            </Parallax>
            <Parallax speed={-0.04} className="absolute -left-2 top-24 hidden sm:block lg:-left-14">
              <div aria-hidden="true" className="bob rounded-2xl border border-line bg-paper p-3 pr-5 shadow-xl" style={{ ["--r" as string]: "-4deg" }}>
                <p className="text-[10px] font-bold uppercase tracking-widest text-ink-2">Precio actualizado</p>
                <p className="font-display text-2xl font-semibold tabular-nums">$ 4.200</p>
                <p className="text-xs text-ink-2">Flat white · en todas las mesas</p>
              </div>
            </Parallax>
            <Parallax speed={0.12} className="absolute -right-2 bottom-20 hidden sm:block lg:-right-10">
              <div aria-hidden="true" className="bob rounded-2xl bg-ink p-3 pr-5 text-cream shadow-xl" style={{ ["--r" as string]: "3deg", animationDelay: "-2.5s" }}>
                <p className="text-[10px] font-bold uppercase tracking-widest opacity-70">Pedido · Mesa 4</p>
                <p className="font-display text-xl font-semibold">Llegó a tu panel</p>
                <p className="text-xs opacity-80">3 productos · $ 12.000</p>
              </div>
            </Parallax>
          </div>
        </div>

        <div className="rise mt-12 flex flex-col items-start justify-between gap-4 rounded-[2rem] border border-line bg-paper p-3 pl-6 sm:flex-row sm:items-center sm:rounded-full" style={{ animationDelay: "0.85s" }}>
          <p className="text-ink-2">
            <strong className="text-ink">{SITE.trialDays} días gratis con todo incluido.</strong> Sin tarjeta, sin permanencia.
          </p>
          <TrackedLink href="/registro" event="cta_registro" eventProps={{ lugar: "hero-barra" }} className="btn btn-primary w-full sm:w-auto">
            Armar mi carta
          </TrackedLink>
        </div>
      </section>

      {/* CINTA */}
      <section aria-label="Lo que resuelve" className="marquee overflow-hidden border-y border-line py-5">
        <div className="marquee-track" aria-hidden="true">
          {[0, 1].map((k) => (
            <ul key={k} className="flex shrink-0 items-center">
              {WORDS.map((w) => (
                <li key={w} className="flex items-center whitespace-nowrap font-display text-2xl font-light sm:text-3xl">
                  <span className="px-6">{w}</span>
                  <span className="text-ink-2">✦</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
        <p className="sr-only">Carta con QR, precios al instante, productos agotados en un toque, pedidos en tu panel, un QR por mesa, sin reimprimir y sin app para tus clientes.</p>
      </section>

      {/* COMO FUNCIONA */}
      <section aria-labelledby="como" className="container-x pt-24">
        <Reveal>
          <h2 id="como" className="max-w-3xl text-4xl leading-[1.08] sm:text-5xl">
            <span className="font-light">De la carta al pedido,</span> <span className="font-semibold">sin papeles en el medio.</span>
          </h2>
        </Reveal>
        <div className="mt-6">
          <StepsShowcase />
        </div>
      </section>

      {/* BENTO */}
      <section aria-labelledby="funciones" className="container-x py-24">
        <Reveal>
          <h2 id="funciones" className="max-w-3xl text-4xl leading-[1.08] sm:text-5xl">
            <span className="font-light">Lo que te saca de encima</span> <span className="font-semibold">en el día a día.</span>
          </h2>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-6 [&>*]:min-w-0">
          <Reveal className="md:col-span-4">
            <article className="lift relative h-full overflow-hidden rounded-[2rem] bg-ink p-8 text-cream">
              <h3 className="text-3xl">Subió el café, cambiás un número</h3>
              <p className="mt-3 max-w-md text-cream/80">Editás el precio en el panel y se actualiza al instante en todas las mesas. Sin reimprimir ni pegar papelitos.</p>
              <div aria-hidden="true" className="mt-8 grid max-w-md grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-2xl bg-cream/10 p-3 sm:gap-3 sm:p-4">
                <div>
                  <p className="text-xs opacity-70">Antes</p>
                  <p className="font-display text-lg font-semibold tabular-nums line-through opacity-70 sm:text-2xl">$ 3.800</p>
                </div>
                <span className="rounded-full bg-cream px-3 py-1 text-sm font-bold text-ink">Guardar</span>
                <div className="text-right">
                  <p className="text-xs opacity-70">Ahora</p>
                  <p className="font-display text-lg font-semibold tabular-nums sm:text-2xl">$ 4.200</p>
                </div>
              </div>
            </article>
          </Reveal>

          <Reveal delay={100} className="md:col-span-2">
            <article className="lift h-full rounded-[2rem] border border-line bg-cream-2 p-8">
              <h3 className="text-2xl">Agotado en un toque</h3>
              <p className="mt-3 text-ink-2">Se terminó el budín: lo marcás y deja de poder pedirse.</p>
              <div aria-hidden="true" className="mt-8 space-y-2 text-sm">
                <p className="flex items-center justify-between rounded-xl bg-paper px-3 py-2 font-semibold"><span>Budín de limón</span><span className="rounded-full bg-danger/12 px-2 py-0.5 text-[11px] font-bold text-danger">Agotado</span></p>
                <p className="flex items-center justify-between rounded-xl bg-paper px-3 py-2 font-semibold"><span>Medialunas x2</span><span className="tabular-nums">$ 3.600</span></p>
              </div>
            </article>
          </Reveal>

          <Reveal delay={100} className="md:col-span-2">
            <article className="lift h-full rounded-[2rem] border border-line bg-paper p-8">
              <h3 className="text-2xl">Pedidos sin anotar</h3>
              <p className="mt-3 text-ink-2">Aparecen en tu panel con aviso sonoro, la mesa y el nombre del cliente.</p>
              <div aria-hidden="true" className="mt-6 rounded-2xl rounded-bl-sm bg-cream-2 p-3 text-sm">
                Mesa 4 · Lucía<br />2 x Flat white<br />1 x Medialunas x2
              </div>
            </article>
          </Reveal>

          <Reveal delay={200} className="md:col-span-2">
            <article className="lift h-full rounded-[2rem] border border-line bg-paper p-8">
              <h3 className="text-2xl">Un QR por mesa</h3>
              <p className="mt-3 text-ink-2">Los generás e imprimís desde el panel. Cada pedido sabe de qué mesa viene.</p>
              <p aria-hidden="true" className="mt-6 truncate rounded-xl border border-dashed border-ink-2 px-3 py-2 text-sm text-ink-2">/c/tu-cafe?mesa=4</p>
            </article>
          </Reveal>

          <Reveal delay={300} className="md:col-span-2">
            <article className="lift h-full rounded-[2rem] border border-line bg-paper p-8">
              <h3 className="text-2xl">Con tu marca</h3>
              <p className="mt-3 text-ink-2">Elegís el color de tu carta y, en Pro, sin el logo de CO Café.</p>
              <div aria-hidden="true" className="mt-6 flex gap-2">
                {["#141210", "#7a3b1d", "#2f6b3a", "#1f3d6b"].map((c) => (
                  <span key={c} className="h-9 w-9 rounded-full border border-line" style={{ background: c }} />
                ))}
              </div>
            </article>
          </Reveal>
        </div>
      </section>

      {/* NUMEROS */}
      <section aria-label="En números" className="container-x pb-24">
        <ul className="grid gap-4 sm:grid-cols-3">
          {[
            { n: SITE.trialDays, pre: "", label: "días para probar con todas las funciones" },
            { n: 0, pre: "", label: "apps que tus clientes tienen que instalar" },
            { n: 0, pre: "$ ", label: "para armar tu carta y probarla" },
          ].map((s, i) => (
            <Reveal key={s.label} as="li" delay={i * 100}>
              <div className="h-full rounded-[2rem] bg-cream-2 p-8">
                <p className="font-display text-6xl font-semibold"><CountUp to={s.n} prefix={s.pre} /></p>
                <p className="mt-3 text-ink-2">{s.label}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* PRECIOS */}
      <section aria-labelledby="precios" className="container-x">
        <Reveal>
          <div className="rounded-[2.5rem] bg-ink p-8 text-cream sm:p-14">
            <h2 id="precios" className="max-w-2xl text-4xl leading-[1.08] sm:text-5xl">
              <span className="font-light">Un plan fijo por mes,</span> <span className="font-semibold">en pesos.</span>
            </h2>
            <ul className="mt-10 grid gap-4 sm:grid-cols-3">
              {PLANS.map((p) => (
                <li key={p.id} className="lift rounded-3xl bg-cream/10 p-6">
                  <p className="text-sm font-bold uppercase tracking-widest opacity-70">{p.name}</p>
                  <p className="mt-2 font-display text-4xl font-semibold tabular-nums">{formatArs(p.priceArs * 100)}</p>
                  <p className="text-sm opacity-70">por mes · {p.maxItems ? `hasta ${p.maxItems} productos` : "productos ilimitados"}</p>
                  <p className="mt-3 text-sm opacity-90">{p.orders ? "Con pedidos desde la mesa" : "Carta con QR"}</p>
                </li>
              ))}
            </ul>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link href="/servicios" className="btn border-cream bg-cream text-ink hover:bg-cream-2">Ver qué incluye cada plan</Link>
              <p className="text-cream/80">Empezás con {SITE.trialDays} días gratis. Sin permanencia.</p>
            </div>
          </div>
        </Reveal>
      </section>

      {/* CIERRE */}
      <section className="container-x py-28 text-center">
        <Reveal>
          <h2 className="mx-auto max-w-3xl text-4xl leading-[1.08] sm:text-6xl">
            <span className="font-light">Dejá de reimprimir</span> <span className="font-semibold">la carta.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-ink-2">Armá la de tu cafetería hoy y probala {SITE.trialDays} días con todas las funciones.</p>
          <TrackedLink href="/registro" event="cta_registro" eventProps={{ lugar: "cierre" }} className="btn btn-primary mt-9">
            Crear mi carta gratis
          </TrackedLink>
        </Reveal>
      </section>
    </>
  );
}
