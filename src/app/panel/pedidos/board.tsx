"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { setOrderStatusAction } from "@/app/actions/orders";
import { formatArs } from "@/lib/site";

export interface BoardOrder {
  id: string;
  number: number;
  table_label: string;
  customer_name: string;
  notes: string;
  total_cents: number;
  status: "nuevo" | "preparando" | "listo" | "entregado" | "cancelado";
  created_at: string;
  items: { name: string; qty: number; price_cents: number }[];
}

const COLS: { status: BoardOrder["status"]; title: string; next?: { to: string; label: string } }[] = [
  { status: "nuevo", title: "Nuevos", next: { to: "preparando", label: "Preparar" } },
  { status: "preparando", title: "En preparación", next: { to: "listo", label: "Marcar listo" } },
  { status: "listo", title: "Listos para entregar", next: { to: "entregado", label: "Entregado" } },
];

const fmtTime = (iso: string) =>
  new Intl.DateTimeFormat("es-AR", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "America/Argentina/Buenos_Aires" }).format(new Date(iso));

function beep() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    for (const [i, f] of [880, 1175].entries()) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.18);
      g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + i * 0.18 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.18 + 0.16);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + i * 0.18);
      o.stop(ctx.currentTime + i * 0.18 + 0.18);
    }
  } catch {
    /* el navegador puede bloquear el audio hasta que el usuario toque la pagina */
  }
}

export function OrdersBoard({ orders }: { orders: BoardOrder[] }) {
  const router = useRouter();
  const [sound, setSound] = useState(false);
  const seen = useRef<Set<string> | null>(null);
  const soundRef = useRef(sound);
  useEffect(() => {
    soundRef.current = sound;
  }, [sound]);

  // Actualiza solo, cada 5 segundos (y al volver a la pestana).
  useEffect(() => {
    const refresh = () => document.visibilityState === "visible" && router.refresh();
    const t = setInterval(refresh, 5000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [router]);

  const newCount = orders.filter((o) => o.status === "nuevo").length;

  // Aviso sonoro y contador en la pestana cuando entra un pedido nuevo.
  useEffect(() => {
    const ids = new Set(orders.map((o) => o.id));
    if (seen.current && soundRef.current && orders.some((o) => o.status === "nuevo" && !seen.current!.has(o.id))) beep();
    seen.current = ids;
  }, [orders]);

  useEffect(() => {
    const base = "Pedidos | Mi panel";
    document.title = newCount > 0 ? `(${newCount}) ${base}` : base;
    return () => {
      document.title = base;
    };
  }, [newCount]);

  const closed = orders.filter((o) => o.status === "entregado" || o.status === "cancelado").reverse();

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          aria-pressed={sound}
          onClick={() => {
            setSound((s) => !s);
            if (!sound) beep();
          }}
          className={`btn btn-sm ${sound ? "btn-primary" : "btn-ghost"}`}
        >
          {sound ? "Sonido activado" : "Activar sonido de avisos"}
        </button>
        <p className="text-sm text-ink-2" role="status" aria-live="polite">
          {newCount > 0 ? `${newCount} ${newCount === 1 ? "pedido nuevo" : "pedidos nuevos"}` : "Esta pantalla se actualiza sola."}
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {COLS.map((col) => {
          const list = orders.filter((o) => o.status === col.status);
          return (
            <section key={col.status} aria-labelledby={`col-${col.status}`} className="rounded-[1.5rem] bg-cream-2 p-4">
              <h2 id={`col-${col.status}`} className="flex items-center justify-between text-lg">
                {col.title}
                <span className="rounded-full bg-ink px-2.5 py-0.5 text-sm font-semibold text-cream">{list.length}</span>
              </h2>
              <ul className="mt-4 grid gap-3">
                {list.length === 0 && <li className="rounded-2xl border border-dashed border-ink-2/40 p-4 text-sm text-ink-2">Sin pedidos.</li>}
                {list.map((o) => (
                  <li key={o.id} className="rounded-2xl border border-line bg-paper p-4">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-display text-xl font-semibold">
                        N.º {o.number}
                        {o.table_label && <span className="font-sans text-base font-bold"> · Mesa {o.table_label}</span>}
                      </p>
                      <p className="shrink-0 text-xs text-ink-2">{fmtTime(o.created_at)} hs</p>
                    </div>
                    {o.customer_name && <p className="text-sm text-ink-2">{o.customer_name}</p>}
                    <ul className="mt-3 space-y-1 text-sm">
                      {o.items.map((i) => (
                        <li key={i.name} className="flex justify-between gap-3">
                          <span className="min-w-0 break-words">
                            <strong>{i.qty} ×</strong> {i.name}
                          </span>
                          <span className="shrink-0 tabular-nums text-ink-2">{formatArs(i.qty * i.price_cents)}</span>
                        </li>
                      ))}
                    </ul>
                    {o.notes && <p className="mt-3 rounded-xl bg-cream-2 p-2 text-sm break-words">“{o.notes}”</p>}
                    <p className="mt-3 flex justify-between border-t border-line pt-2 font-semibold">
                      <span>Total</span>
                      <span className="tabular-nums">{formatArs(o.total_cents)}</span>
                    </p>
                    <div className="mt-3 flex gap-2">
                      <form action={setOrderStatusAction} className="flex-1">
                        <input type="hidden" name="id" value={o.id} />
                        <input type="hidden" name="status" value={col.next!.to} />
                        <button type="submit" className="btn btn-primary btn-sm w-full">{col.next!.label}</button>
                      </form>
                      <form action={setOrderStatusAction}>
                        <input type="hidden" name="id" value={o.id} />
                        <input type="hidden" name="status" value="cancelado" />
                        <button type="submit" className="btn btn-ghost btn-sm" aria-label={`Cancelar el pedido ${o.number}`}>Cancelar</button>
                      </form>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      {closed.length > 0 && (
        <details className="card">
          <summary className="cursor-pointer font-display text-lg font-semibold">Cerrados en las últimas 24 horas ({closed.length})</summary>
          <ul className="mt-4 divide-y divide-line text-sm">
            {closed.map((o) => (
              <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span>
                  <strong>N.º {o.number}</strong>
                  {o.table_label && ` · Mesa ${o.table_label}`} · {o.items.map((i) => `${i.qty} ${i.name}`).join(", ")}
                </span>
                <span className="flex items-center gap-3">
                  <span className="tabular-nums">{formatArs(o.total_cents)}</span>
                  <span className={`rounded-full border-2 px-2 text-xs font-bold ${o.status === "entregado" ? "border-ok text-ok" : "border-danger text-danger"}`}>
                    {o.status === "entregado" ? "Entregado" : "Cancelado"}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
