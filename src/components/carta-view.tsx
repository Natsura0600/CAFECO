"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { placeOrderAction } from "@/app/actions/orders";
import { formatArs, SITE, whatsappLink } from "@/lib/site";
import { digitsOnly } from "@/lib/validation";
import type { CategoryWithItems } from "@/lib/venues";
import { JsonLd } from "@/components/json-ld";
import { track } from "@/components/consent";
import { TrackedAnchor } from "@/components/tracked-link";

export interface CartaVenue {
  slug: string;
  name: string;
  description: string;
  whatsapp: string;
  accent: string;
  showBrand: boolean;
  /** Si es true, la carta permite armar el pedido y enviarlo al panel de la cafetería. */
  ordersOn?: boolean;
  /** Carta de ejemplo: el pedido se simula y no se guarda. */
  demo?: boolean;
}

/** Elige texto claro u oscuro segun la luminancia del color de acento (contraste legible). */
function readableOn(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const lin = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const lum = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  return lum > 0.4 ? "#141210" : "#f5efe3";
}

export function CartaView({
  venue,
  menu,
  url,
  mesa = "",
  standalone = true,
}: {
  venue: CartaVenue;
  menu: CategoryWithItems[];
  url?: string;
  mesa?: string;
  standalone?: boolean;
}) {
  const Body = standalone ? "main" : "div";
  const accent = /^#[0-9a-fA-F]{6}$/.test(venue.accent) ? venue.accent : "#141210";
  const wa = digitsOnly(venue.whatsapp);
  const populated = menu.filter((c) => c.items.length > 0);
  const ordersOn = Boolean(venue.ordersOn);

  const [qty, setQty] = useState<Record<string, number>>({});
  const [open, setOpen] = useState(false);
  const [client, setClient] = useState("");
  const [table, setTable] = useState(mesa);
  const [notes, setNotes] = useState("");
  const [sent, setSent] = useState<number | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [website, setWebsite] = useState("");
  const dialogRef = useRef<HTMLDivElement>(null);

  const lines = useMemo(() => {
    const out: { id: string; name: string; price: number; n: number }[] = [];
    for (const c of menu) for (const it of c.items) if (qty[it.id]) out.push({ id: it.id, name: it.name, price: it.price_cents, n: qty[it.id] });
    return out;
  }, [menu, qty]);
  const count = lines.reduce((a, l) => a + l.n, 0);
  const total = lines.reduce((a, l) => a + l.n * l.price, 0);

  const change = (id: string, delta: number) =>
    setQty((q) => {
      const next = Math.max(0, Math.min(20, (q[id] ?? 0) + delta));
      const copy = { ...q };
      if (next === 0) delete copy[id];
      else copy[id] = next;
      return copy;
    });

  useEffect(() => {
    if (!open) return;
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeAll();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, sent]);

  async function send() {
    setError("");
    if (venue.demo) {
      setSent(Math.floor(Math.random() * 40) + 12);
      return;
    }
    setSending(true);
    try {
      const res = await placeOrderAction({
        slug: venue.slug,
        mesa: table.trim(),
        name: client.trim(),
        notes: notes.trim(),
        website,
        items: lines.map((l) => ({ id: l.id, qty: l.n })),
      });
      if (res.ok) {
        setSent(res.number);
        track("pedido_enviado", { items: String(count) });
      } else setError(res.error);
    } catch {
      setError("No pudimos enviar el pedido. Revisá tu conexión y probá de nuevo.");
    } finally {
      setSending(false);
    }
  }

  function closeAll() {
    setOpen(false);
    if (sent !== null) {
      setQty({});
      setNotes("");
      setSent(null);
    }
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CafeOrCoffeeShop",
    name: venue.name,
    description: venue.description || undefined,
    url,
    telephone: wa ? `+${wa}` : undefined,
    hasMenu: {
      "@type": "Menu",
      hasMenuSection: populated.map((cat) => ({
        "@type": "MenuSection",
        name: cat.name,
        hasMenuItem: cat.items.map((it) => ({
          "@type": "MenuItem",
          name: it.name,
          description: it.description || undefined,
          offers: { "@type": "Offer", price: (it.price_cents / 100).toFixed(2), priceCurrency: "ARS" },
        })),
      })),
    },
  };

  return (
    <div className="mx-auto min-h-dvh max-w-2xl overflow-x-clip bg-cream" style={{ ["--accent" as string]: accent }}>
      <JsonLd data={jsonLd} />
      <header className="px-5 pb-8 pt-10" style={{ background: accent, color: readableOn(accent) }}>
        {mesa && ordersOn && <p className="mb-2 text-xs font-bold uppercase tracking-widest opacity-80">Mesa {mesa}</p>}
        <h1 className="text-4xl">{venue.name}</h1>
        {venue.description && <p className="mt-3 max-w-prose opacity-90">{venue.description}</p>}
        {wa && (
          <TrackedAnchor
            href={whatsappLink(`Hola ${venue.name}! Quería hacer una consulta.`, wa)}
            target="_blank"
            rel="noopener noreferrer"
            event="click_whatsapp_carta"
            className="mt-5 inline-flex min-h-11 items-center rounded-full border-2 px-5 text-sm font-semibold"
            style={{ borderColor: "currentColor" }}
          >
            Consultar por WhatsApp
          </TrackedAnchor>
        )}
      </header>

      {populated.length > 0 && (
        <nav aria-label="Categorías" className="sticky top-0 z-10 border-b border-line bg-cream/95 backdrop-blur">
          <ul className="flex gap-2 overflow-x-auto px-5 py-3">
            {populated.map((cat) => (
              <li key={cat.id} className="shrink-0">
                <a href={`#cat-${cat.id}`} className="inline-flex min-h-10 items-center rounded-full border-2 border-ink px-4 text-sm font-semibold">
                  {cat.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <Body id={standalone ? "contenido" : undefined} className={`px-5 ${ordersOn ? "pb-32" : "pb-16"}`}>
        {populated.length === 0 ? (
          <p className="mt-12 rounded-2xl border-2 border-dashed border-line p-8 text-center text-ink-2">
            Esta cafetería todavía está cargando su carta. Volvé en unos minutos.
          </p>
        ) : (
          populated.map((cat) => (
            <section key={cat.id} id={`cat-${cat.id}`} className="scroll-mt-16 pt-8" aria-labelledby={`h-${cat.id}`}>
              <h2 id={`h-${cat.id}`} className="text-2xl">
                {cat.name}
              </h2>
              <ul className="mt-2 divide-y divide-line">
                {cat.items.map((it) => {
                  const n = qty[it.id] ?? 0;
                  return (
                    <li key={it.id} className="flex items-start justify-between gap-4 py-4">
                      <div className="min-w-0 break-words">
                        <div>
                          <p className={`font-semibold ${it.available ? "" : "text-ink-2 line-through"}`}>{it.name}</p>
                          {it.description && <p className="mt-0.5 text-sm text-ink-2">{it.description}</p>}
                        </div>
                        {!it.available && <p className="mt-1 text-xs font-bold uppercase tracking-wide text-danger">Agotado</p>}
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-2">
                        <p className={`font-semibold tabular-nums ${it.available ? "" : "text-ink-2"}`}>{formatArs(it.price_cents)}</p>
                        {ordersOn && it.available &&
                          (n === 0 ? (
                            <button
                              type="button"
                              onClick={() => change(it.id, 1)}
                              aria-label={`Agregar ${it.name} al pedido`}
                              className="inline-flex h-10 min-w-10 items-center justify-center rounded-full border-2 border-ink px-3 text-sm font-bold transition-colors hover:bg-ink hover:text-cream"
                            >
                              Agregar
                            </button>
                          ) : (
                            <div className="inline-flex items-center rounded-full border-2 border-ink bg-ink text-cream" role="group" aria-label={`Cantidad de ${it.name}`}>
                              <button type="button" onClick={() => change(it.id, -1)} aria-label={`Quitar uno de ${it.name}`} className="h-10 w-10 text-lg font-bold">−</button>
                              <span className="min-w-6 text-center text-sm font-bold tabular-nums" aria-live="polite">{n}</span>
                              <button type="button" onClick={() => change(it.id, 1)} aria-label={`Agregar uno más de ${it.name}`} className="h-10 w-10 text-lg font-bold">+</button>
                            </div>
                          ))}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        )}
      </Body>

      {venue.showBrand && (
        <footer className={`border-t border-line px-5 py-6 text-center text-sm text-ink-2 ${ordersOn ? "mb-24" : ""}`}>
          Carta hecha con{" "}
          <a href={SITE.url} className="font-semibold text-ink underline underline-offset-2">
            {SITE.product} · {SITE.brand}
          </a>
        </footer>
      )}

      {ordersOn && count > 0 && !open && (
        <div className="fixed inset-x-0 bottom-0 z-20 px-4 pb-4">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="mx-auto flex w-full max-w-2xl items-center justify-between rounded-full bg-ink px-6 py-4 text-cream shadow-2xl"
          >
            <span className="font-semibold">Ver mi pedido ({count})</span>
            <span className="font-semibold tabular-nums">{formatArs(total)}</span>
          </button>
        </div>
      )}

      {ordersOn && open && (
        <div className="fixed inset-0 z-30 flex items-end justify-center bg-ink/60" onClick={closeAll}>
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="pedido-titulo"
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-[2rem] bg-paper p-6 outline-none"
          >
            <div className="flex items-center justify-between">
              <h2 id="pedido-titulo" className="text-2xl">Tu pedido</h2>
              <button type="button" onClick={closeAll} className="btn btn-ghost btn-sm">Cerrar</button>
            </div>
            {sent !== null ? (
              <div className="py-8 text-center" role="status">
                <p className="font-display text-5xl font-semibold">N.º {sent}</p>
                <h3 className="mt-3 text-2xl">¡Pedido enviado!</h3>
                <p className="mx-auto mt-2 max-w-sm text-ink-2">
                  {venue.demo ? "Es una carta de ejemplo: en la tuya, el pedido aparece al instante en tu panel." : `${venue.name} ya lo recibió y te lo va a llevar${table.trim() ? ` a la mesa ${table.trim()}` : ""}.`}
                </p>
                <button type="button" onClick={closeAll} className="btn btn-primary mt-6">Volver a la carta</button>
              </div>
            ) : lines.length === 0 ? (
              <p className="mt-6 text-ink-2">Todavía no agregaste nada.</p>
            ) : (
              <>
                <ul className="mt-4 divide-y divide-line">
                  {lines.map((l) => (
                    <li key={l.id} className="flex items-center justify-between gap-3 py-3">
                      <span className="min-w-0 break-words">
                        <span className="font-semibold">{l.n} × {l.name}</span>
                      </span>
                      <span className="flex shrink-0 items-center gap-3">
                        <span className="tabular-nums">{formatArs(l.n * l.price)}</span>
                        <button type="button" onClick={() => change(l.id, -l.n)} aria-label={`Quitar ${l.name} del pedido`} className="text-sm font-semibold text-danger underline underline-offset-2">Quitar</button>
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 flex justify-between border-t-2 border-ink pt-3 text-lg font-semibold">
                  <span>Total</span>
                  <span className="tabular-nums">{formatArs(total)}</span>
                </p>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="p-mesa" className="label">Mesa</label>
                    <input id="p-mesa" className="field" value={table} onChange={(e) => setTable(e.target.value.slice(0, 12))} placeholder="Ej: 4" autoComplete="off" />
                  </div>
                  <div>
                    <label htmlFor="p-nombre" className="label">A nombre de</label>
                    <input id="p-nombre" className="field" value={client} onChange={(e) => setClient(e.target.value.slice(0, 40))} placeholder="Tu nombre" autoComplete="given-name" />
                  </div>
                </div>
                <div className="mt-4">
                  <label htmlFor="p-notas" className="label">Aclaraciones <span className="font-normal text-ink-2">(opcional)</span></label>
                  <textarea id="p-notas" className="field !min-h-20" value={notes} onChange={(e) => setNotes(e.target.value.slice(0, 200))} placeholder="Sin azúcar, leche de almendras…" />
                </div>
                <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                  <label>Sitio web<input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
                </div>
                {error && <p role="alert" className="mt-4 rounded-xl border-2 border-danger bg-danger/10 p-3 text-sm font-semibold text-danger">{error}</p>}
                <button type="button" onClick={send} disabled={sending} className="btn btn-primary mt-6 w-full">
                  {sending ? "Enviando…" : "Enviar pedido"}
                </button>
                <p className="hint mt-3 text-center">{venue.demo ? "Es una carta de ejemplo: no se envía a ninguna cafetería." : "El pedido le llega directo a la cafetería. El pago lo hacés en el local."}</p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
