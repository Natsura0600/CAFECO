import type { Metadata } from "next";
import Link from "next/link";
import QRCode from "qrcode";
import { TrackedAnchor } from "@/components/tracked-link";
import { requireUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { PLANS, SITE, formatArs, planLabel, whatsappLink } from "@/lib/site";
import { countItems, getVenueByUser, isPublished, trialDaysLeft } from "@/lib/venues";

export const metadata: Metadata = { title: "Resumen" };

export default async function PanelHome({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const user = await requireUser();
  const venue = await getVenueByUser(user.id);
  if (!venue) return <p>No encontramos tu cafetería. Escribinos por WhatsApp para ayudarte.</p>;
  const { plan: wantedPlan } = await searchParams;

  const [items, cats] = await Promise.all([
    countItems(venue.id),
    query<{ n: string }>("select count(*)::text as n from categories where venue_id = $1", [venue.id]),
  ]);
  const categories = Number(cats[0]?.n ?? 0);

  const url = `${SITE.url}/c/${venue.slug}`;
  const qrSvg = await QRCode.toString(url, { type: "svg", margin: 1, width: 256, color: { dark: "#141210", light: "#ffffff" } });
  const qrDownload = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(qrSvg)}`;
  const published = isPublished(venue);
  const days = trialDaysLeft(venue);

  const steps = [
    { done: categories > 0, text: "Creá tu primera categoría", href: "/panel/carta" },
    { done: items > 0, text: "Cargá tus productos con precio", href: "/panel/carta" },
    { done: venue.whatsapp !== "", text: "Agregá tu WhatsApp para recibir consultas", href: "/panel/ajustes" },
    { done: venue.orders_enabled, text: "Imprimí los QR de tus mesas", href: "/panel/mesas" },
  ];

  const activationLink = (planName: string) =>
    whatsappLink(`Hola ${SITE.brand}! Quiero activar el plan ${planName} para mi carta "${venue.name}". Mi email es ${user.email}.`);

  return (
    <div className="grid gap-8">
      <div>
        <p className="eyebrow">Hola, {user.name.split(" ")[0]}</p>
        <h1 className="mt-1 text-3xl sm:text-4xl">{venue.name}</h1>
      </div>

      <section aria-labelledby="estado" className="grid gap-6 md:grid-cols-[1fr_auto]">
        <div className="card">
          <h2 id="estado" className="text-xl">Estado de tu carta</h2>
          <p className="mt-3">
            <span
              className={`inline-block rounded-full border-2 px-3 py-0.5 text-sm font-bold ${
                published ? "border-ok text-ok" : "border-danger text-danger"
              }`}
            >
              {published ? "Publicada" : "En pausa"}
            </span>{" "}
            <span className="ml-1 text-ink-2">
              Plan: <strong className="text-ink">{planLabel(venue.plan)}</strong>
              {venue.plan_status === "prueba" && (published ? ` · te quedan ${days} ${days === 1 ? "día" : "días"} de prueba` : " · la prueba terminó")}
            </span>
          </p>
          <p className="mt-4 break-all text-sm">
            Link de tu carta:{" "}
            <a href={`/c/${venue.slug}`} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-2">
              {url}
            </a>
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href={`/c/${venue.slug}`} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">Ver mi carta</a>
            <Link href="/panel/carta" className="btn btn-ghost btn-sm">Editar carta</Link>
          </div>
        </div>
        <div className="card flex flex-col items-center">
          <h2 className="text-lg">Tu código QR</h2>
          <div
            role="img"
            aria-label={`Código QR que lleva a ${url}`}
            className="mt-3 h-40 w-40 overflow-hidden rounded-lg border border-line bg-white [&_svg]:h-full [&_svg]:w-full"
            dangerouslySetInnerHTML={{ __html: qrSvg }}
          />
          <a href={qrDownload} download={`qr-${venue.slug}.svg`} className="btn btn-ghost btn-sm mt-4">Descargar QR</a>
        </div>
      </section>

      <section aria-labelledby="pasos" className="card">
        <h2 id="pasos" className="text-xl">Primeros pasos</h2>
        <ul className="mt-4 space-y-3">
          {steps.map((s) => (
            <li key={s.text} className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className={`flex h-6 w-6 items-center justify-center rounded-full border-2 text-xs font-bold ${
                  s.done ? "border-ok bg-ok text-white" : "border-ink-2"
                }`}
              >
                {s.done ? "✓" : ""}
              </span>
              <Link href={s.href} className={s.done ? "text-ink-2 line-through" : "font-semibold underline underline-offset-2"}>
                {s.text}
              </Link>
              <span className="sr-only">{s.done ? "(hecho)" : "(pendiente)"}</span>
            </li>
          ))}
        </ul>
      </section>

      {venue.plan_status !== "activo" && (
        <section aria-labelledby="planes" className="card">
          <h2 id="planes" className="text-xl">Activá tu plan</h2>
          <p className="mt-2 max-w-2xl text-ink-2">
            Elegí un plan y escribinos por WhatsApp con el mensaje ya armado. Coordinamos el pago y activamos tu plan.
          </p>
          <ul className="mt-5 grid gap-4 md:grid-cols-3">
            {PLANS.map((p) => (
              <li key={p.id} className={`rounded-xl border-2 p-4 ${wantedPlan === p.id ? "border-ink bg-cream-2" : "border-line"}`}>
                <p className="font-display text-lg font-semibold">{p.name}</p>
                <p className="tabular-nums">{formatArs(p.priceArs * 100)} /mes</p>
                <TrackedAnchor
                  href={activationLink(p.name)}
                  target="_blank"
                  rel="noopener noreferrer"
                  event="activar_plan"
                  eventProps={{ plan: p.id }}
                  className={`btn btn-sm mt-3 w-full ${p.highlighted ? "btn-primary" : "btn-ghost"}`}
                >
                  Activar por WhatsApp
                </TrackedAnchor>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
