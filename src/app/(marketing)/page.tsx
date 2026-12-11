import type { Metadata } from "next";
import Link from "next/link";
import { CountUp } from "@/components/count-up";
import { JsonLd } from "@/components/json-ld";
import { Parallax } from "@/components/parallax";
import { PhoneFrame, ScreenCobros } from "@/components/app-screens";
import { Reveal } from "@/components/reveal";
import { StepsShowcase } from "@/components/steps-showcase";
import { TrackedLink } from "@/components/tracked-link";
import { PLANS, SITE, formatArs } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: `${SITE.product} para inmobiliarias | ${SITE.brand}` },
  alternates: { canonical: "/" },
};

const WORDS = ["Ajuste por ICL", "Ajuste por IPC", "Recibos numerados", "Cobros del mes", "Recordatorios por WhatsApp", "Vista para propietarios", "Contratos por vencer", "Pagos parciales"];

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
  const paid = PLANS.filter((p) => p.priceArs > 0);

  return (
    <>
      <JsonLd data={jsonLd} />

      {/* HERO */}
      <section className="container-x relative pb-10 pt-6 md:pt-10">
        <div className="grid items-center gap-10 lg:grid-cols-[1.25fr_0.75fr]">
          <div>
            <p className="rise eyebrow" style={{ animationDelay: "0.05s" }}>Para inmobiliarias y administradores</p>
            <h1 className="mt-5 text-[2.6rem] leading-[1.04] sm:text-6xl lg:text-7xl">
              <span className="rise block font-light" style={{ animationDelay: "0.15s" }}>Tus alquileres,</span>
              <span className="rise block font-semibold" style={{ animationDelay: "0.3s" }}>sin Excel ni cuadernos.</span>
            </h1>
            <p className="rise mt-7 max-w-xl text-lg text-ink-2 sm:text-xl" style={{ animationDelay: "0.5s" }}>
              Cargás los contratos una vez. El sistema calcula los ajustes, lleva los cobros, arma los recibos y te avisa <strong className="text-ink">qué vence y a quién reclamarle</strong>.
            </p>
            <div className="rise mt-9 flex flex-wrap items-center gap-3" style={{ animationDelay: "0.65s" }}>
              <TrackedLink href="/registro" event="cta_registro" eventProps={{ lugar: "hero" }} className="btn btn-primary">
                Crear mi cuenta gratis
              </TrackedLink>
              <Link href="/servicios" className="btn btn-ghost">Ver planes</Link>
            </div>
          </div>

          <div className="rise relative mx-auto w-full max-w-sm pb-4 lg:max-w-none" style={{ animationDelay: "0.4s" }}>
            <Parallax speed={0.05}>
              <PhoneFrame className="rotate-[2.5deg]">
                <ScreenCobros />
              </PhoneFrame>
            </Parallax>
            <Parallax speed={-0.04} className="absolute -left-2 top-24 hidden sm:block lg:-left-14">
              <div aria-hidden="true" className="bob rounded-2xl border border-line bg-paper p-3 pr-5 shadow-xl" style={{ ["--r" as string]: "-4deg" }}>
                <p className="text-[10px] font-bold uppercase tracking-widest text-ink-2">Ajuste ICL</p>
                <p className="font-display text-2xl font-semibold tabular-nums">+18,4 %</p>
                <p className="text-xs text-ink-2">Lavalle 88 → $ 349.000</p>
              </div>
            </Parallax>
            <Parallax speed={0.12} className="absolute -right-2 bottom-20 hidden sm:block lg:-right-10">
              <div aria-hidden="true" className="bob rounded-2xl bg-ink p-3 pr-5 text-cream shadow-xl" style={{ ["--r" as string]: "3deg", animationDelay: "-2.5s" }}>
                <p className="text-[10px] font-bold uppercase tracking-widest opacity-70">Recibo N.º 128</p>
                <p className="font-display text-xl font-semibold">Emitido</p>
                <p className="text-xs opacity-80">Mitre 345 · sin saldo</p>
              </div>
            </Parallax>
          </div>
        </div>

        <div className="rise mt-12 flex flex-col items-start justify-between gap-4 rounded-[2rem] border border-line bg-paper p-3 pl-6 sm:flex-row sm:items-center sm:rounded-full" style={{ animationDelay: "0.85s" }}>
          <p className="text-ink-2">
            <strong className="text-ink">{SITE.trialDays} días con todo incluido.</strong> Sin tarjeta, sin permanencia.
          </p>
          <TrackedLink href="/registro" event="cta_registro" eventProps={{ lugar: "hero-barra" }} className="btn btn-primary w-full sm:w-auto">
            Probalo ahora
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
        <p className="sr-only">Ajuste por ICL e IPC, recibos numerados, cobros del mes, recordatorios por WhatsApp, vista para propietarios, contratos por vencer y pagos parciales.</p>
      </section>

      {/* COMO FUNCIONA (scroll con telefono fijo) */}
      <section aria-labelledby="como" className="container-x pt-24">
        <Reveal>
          <h2 id="como" className="max-w-3xl text-4xl leading-[1.08] sm:text-5xl">
            <span className="font-light">Del contrato al recibo,</span> <span className="font-semibold">en un solo lugar.</span>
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
            <span className="font-light">Lo que hoy hacés a mano,</span> <span className="font-semibold">resuelto.</span>
          </h2>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-6 [&>*]:min-w-0">
          <Reveal className="md:col-span-4">
            <article className="lift relative h-full overflow-hidden rounded-[2rem] bg-ink p-8 text-cream">
              <h3 className="text-3xl">Ajuste calculado</h3>
              <p className="mt-3 max-w-md text-cream/80">Por ICL, IPC o porcentaje fijo. Te muestra la cuenta completa y vos lo confirmás o lo corregís antes de aplicarlo.</p>
              <div aria-hidden="true" className="mt-8 grid max-w-md grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-2xl bg-cream/10 p-3 sm:gap-3 sm:p-4">
                <div>
                  <p className="text-xs opacity-70">Hoy</p>
                  <p className="font-display text-lg font-semibold tabular-nums sm:text-2xl">$ 295.000</p>
                </div>
                <span className="rounded-full bg-cream px-3 py-1 text-sm font-bold text-ink">+18,4 %</span>
                <div className="text-right">
                  <p className="text-xs opacity-70">Desde enero</p>
                  <p className="font-display text-lg font-semibold tabular-nums sm:text-2xl">$ 349.000</p>
                </div>
              </div>
            </article>
          </Reveal>

          <Reveal delay={100} className="md:col-span-2">
            <article className="lift h-full rounded-[2rem] border border-line bg-cream-2 p-8">
              <h3 className="text-2xl">Cobros del mes</h3>
              <p className="mt-3 text-ink-2">Quién pagó, quién debe y quién vence pronto. Con pagos parciales.</p>
              <div aria-hidden="true" className="mt-8 space-y-3">
                {[["Pagado", 1, "bg-ok"], ["Parcial", 0.55, "bg-ink"], ["Atrasado", 0.12, "bg-danger"]].map(([l, v, c]) => (
                  <div key={l as string}>
                    <p className="mb-1 text-xs font-semibold">{l}</p>
                    <div className="h-2 overflow-hidden rounded-full bg-ink/10">
                      <div className={`fillbar h-full rounded-full ${c}`} style={{ ["--to" as string]: v as number }} />
                    </div>
                  </div>
                ))}
              </div>
            </article>
          </Reveal>

          <Reveal delay={100} className="md:col-span-2">
            <article className="lift h-full rounded-[2rem] border border-line bg-paper p-8">
              <h3 className="text-2xl">Recordatorio a un toque</h3>
              <p className="mt-3 text-ink-2">El mensaje ya viene escrito. Lo mandás por WhatsApp o mail.</p>
              <div aria-hidden="true" className="mt-6 rounded-2xl rounded-bl-sm bg-cream-2 p-3 text-sm">
                Hola Carolina, te escribimos de la inmobiliaria: figura pendiente el alquiler de diciembre de Lavalle 88 ($ 295.000).
              </div>
            </article>
          </Reveal>

          <Reveal delay={200} className="md:col-span-2">
            <article className="lift h-full rounded-[2rem] border border-line bg-paper p-8">
              <h3 className="text-2xl">Avisos que no se escapan</h3>
              <p className="mt-3 text-ink-2">Contratos que vencen en 90 días y ajustes que llegan en los próximos 30.</p>
              <ul aria-hidden="true" className="mt-6 space-y-2 text-sm font-semibold">
                <li className="flex justify-between rounded-xl bg-cream-2 px-3 py-2"><span>Ajuste · Lavalle 88</span><span>en 12 días</span></li>
                <li className="flex justify-between rounded-xl bg-cream-2 px-3 py-2"><span>Vence · Sarmiento 70</span><span>en 61 días</span></li>
              </ul>
            </article>
          </Reveal>

          <Reveal delay={300} className="md:col-span-2">
            <article className="lift h-full rounded-[2rem] border border-line bg-paper p-8">
              <h3 className="text-2xl">Link para el propietario</h3>
              <p className="mt-3 text-ink-2">Ve el estado de cobros de sus propiedades, sin llamarte. Sin datos personales del inquilino.</p>
              <p aria-hidden="true" className="mt-6 truncate rounded-xl border border-dashed border-ink-2 px-3 py-2 text-sm text-ink-2">/p/8f3a…c91d</p>
            </article>
          </Reveal>
        </div>
      </section>

      {/* NUMEROS */}
      <section aria-label="En números" className="container-x pb-24">
        <ul className="grid gap-4 sm:grid-cols-3">
          {[
            { n: 3, pre: "", suf: "", label: "formas de ajustar: ICL, IPC o porcentaje fijo" },
            { n: SITE.trialDays, pre: "", suf: "", label: "días para probar con todas las funciones" },
            { n: 0, pre: "$ ", suf: "", label: "para administrar tu primer contrato" },
          ].map((s, i) => (
            <Reveal key={s.label} as="li" delay={i * 100}>
              <div className="h-full rounded-[2rem] bg-cream-2 p-8">
                <p className="font-display text-6xl font-semibold"><CountUp to={s.n} prefix={s.pre} suffix={s.suf} /></p>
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
              <span className="font-light">Pagás según</span> <span className="font-semibold">cuántos contratos administrás.</span>
            </h2>
            <ul className="mt-10 grid gap-4 sm:grid-cols-3">
              {paid.map((p) => (
                <li key={p.id} className="lift rounded-3xl bg-cream/10 p-6">
                  <p className="text-sm font-bold uppercase tracking-widest opacity-70">{p.name}</p>
                  <p className="mt-2 font-display text-4xl font-semibold tabular-nums">{formatArs(p.priceArs * 100)}</p>
                  <p className="text-sm opacity-70">por mes · hasta {p.maxContracts} contratos</p>
                </li>
              ))}
            </ul>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link href="/servicios" className="btn border-cream bg-cream text-ink hover:bg-cream-2">Ver todos los planes</Link>
              <p className="text-cream/80">Y un plan Gratis para 1 contrato. Sin permanencia.</p>
            </div>
          </div>
        </Reveal>
      </section>

      {/* CIERRE */}
      <section className="container-x py-28 text-center">
        <Reveal>
          <h2 className="mx-auto max-w-3xl text-4xl leading-[1.08] sm:text-6xl">
            <span className="font-light">Dejá de calcular</span> <span className="font-semibold">ajustes a mano.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-ink-2">Cargá tu primer contrato hoy y probalo {SITE.trialDays} días con todas las funciones.</p>
          <TrackedLink href="/registro" event="cta_registro" eventProps={{ lugar: "cierre" }} className="btn btn-primary mt-9">
            Crear mi cuenta gratis
          </TrackedLink>
        </Reveal>
      </section>
    </>
  );
}
