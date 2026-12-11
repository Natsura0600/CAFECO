import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StatusBadge } from "@/components/status-badge";
import { query, queryOne } from "@/lib/db";
import { fmtDate, monthLabel, monthStart, todayAR } from "@/lib/dates";
import { SITE, formatArs } from "@/lib/site";
import { chargeStatus, ensureCharges, type ChargeRow } from "@/lib/rentals";

export const metadata: Metadata = { title: "Estado de cobros", robots: { index: false, follow: false } };

const TOKEN = /^[0-9a-f]{36}$/;

// Muestra solo nombre de pila e inicial del apellido del inquilino.
const shortName = (full: string) => {
  const [first, ...rest] = full.trim().split(/\s+/);
  return rest.length ? `${first} ${rest[rest.length - 1][0]}.` : first;
};

export default async function OwnerViewPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!TOKEN.test(token)) notFound();
  const owner = await queryOne<{ id: string; name: string; agency_id: string; agency_name: string }>(
    "select c.id, c.name, c.agency_id, a.name as agency_name from contacts c join agencies a on a.id = c.agency_id where c.share_token = $1 and c.kind = 'propietario'",
    [token],
  );
  if (!owner) notFound();
  await ensureCharges(owner.agency_id);
  const today = todayAR();
  const period = monthStart(today);
  const rows = await query<ChargeRow & { property_id: string; tenant_name: string; paid_on: string | null }>(
    `select ch.id, ch.contract_id, ch.period, ch.due_date, ch.amount_cents, pr.id as property_id,
            coalesce((select sum(p.amount_cents) from payments p where p.charge_id = ch.id), 0)::int as paid_cents,
            (select max(p.paid_on) from payments p where p.charge_id = ch.id) as paid_on,
            pr.address, t.name as tenant_name, '' as tenant_phone, '' as tenant_email
     from charges ch join contracts c on c.id = ch.contract_id join properties pr on pr.id = c.property_id join contacts t on t.id = c.tenant_id
     where pr.owner_id = $1 and c.status = 'vigente' and ch.period <= $2 and ch.period >= ($2::date - interval '6 months')
     order by pr.address, ch.period desc`,
    [owner.id, period],
  );
  const byProperty = new Map<string, typeof rows>();
  for (const r of rows) byProperty.set(r.property_id, [...(byProperty.get(r.property_id) ?? []), r]);

  return (
    <main id="contenido" className="container-x max-w-3xl py-10">
      <p className="eyebrow">{owner.agency_name}</p>
      <h1 className="mt-1 text-3xl sm:text-4xl">Estado de cobros de {owner.name}</h1>
      <p className="mt-2 text-sm text-ink-2">Actualizado al {fmtDate(today)}. Este link es privado: no lo compartas.</p>

      {byProperty.size === 0 ? (
        <p className="mt-8 rounded-2xl border-2 border-dashed border-line p-8 text-center text-ink-2">Todavía no hay propiedades alquiladas para mostrar.</p>
      ) : (
        <ul className="mt-8 grid gap-6">
          {[...byProperty.entries()].map(([pid, list]) => (
            <li key={pid} className="card">
              <h2 className="text-xl">{list[0].address}</h2>
              <p className="text-sm text-ink-2">Inquilino: {shortName(list[0].tenant_name)}</p>
              <ul className="mt-4 divide-y divide-line">
                {list.map((c) => (
                  <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                    <span className="capitalize">{monthLabel(c.period)}</span>
                    <span className="flex items-center gap-3">
                      {c.paid_on && <span className="text-xs text-ink-2">pagó el {fmtDate(c.paid_on)}</span>}
                      <span className="tabular-nums">{formatArs(c.amount_cents)}</span>
                      <StatusBadge status={chargeStatus(c, today)} />
                    </span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-10 text-center text-xs text-ink-2">{SITE.product} · {SITE.brand}</p>
    </main>
  );
}
