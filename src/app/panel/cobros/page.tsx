import type { Metadata } from "next";
import Link from "next/link";
import { StatusBadge } from "@/components/status-badge";
import { requireUser } from "@/lib/auth";
import { addMonths, fmtDate, isMonth, monthLabel, monthStart, todayAR } from "@/lib/dates";
import { reminderLinks } from "@/lib/reminders";
import { formatArs } from "@/lib/site";
import { chargeStatus, chargesForMonth, ensureCharges, getAgencyByUser } from "@/lib/rentals";
import { PaymentForm } from "./payment-form";

export const metadata: Metadata = { title: "Cobros" };

const toInput = (cents: number) => (cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2).replace(".", ","));

export default async function CobrosPage({ searchParams }: { searchParams: Promise<{ mes?: string }> }) {
  const user = await requireUser();
  const agency = await getAgencyByUser(user.id);
  if (!agency) return null;
  const { mes } = await searchParams;
  const today = todayAR();
  const period = mes && isMonth(mes) ? `${mes}-01` : monthStart(today);
  await ensureCharges(agency.id);
  const rows = await chargesForMonth(agency.id, period);

  const total = rows.reduce((s, c) => s + c.amount_cents, 0);
  const paid = rows.reduce((s, c) => s + Math.min(c.paid_cents, c.amount_cents), 0);
  const prev = addMonths(period, -1).slice(0, 7);
  const next = addMonths(period, 1).slice(0, 7);

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl capitalize sm:text-4xl">Cobros de {monthLabel(period)}</h1>
          <p className="mt-2 text-ink-2">
            Cobrado <strong className="text-ink">{formatArs(paid)}</strong> de {formatArs(total)}
          </p>
        </div>
        <nav aria-label="Cambiar de mes" className="flex gap-2">
          <Link href={`/panel/cobros?mes=${prev}`} className="btn btn-ghost btn-sm">← Anterior</Link>
          <Link href="/panel/cobros" className="btn btn-ghost btn-sm">Este mes</Link>
          <Link href={`/panel/cobros?mes=${next}`} className="btn btn-ghost btn-sm">Siguiente →</Link>
        </nav>
      </div>

      {rows.length === 0 ? (
        <p className="rounded-2xl border-2 border-dashed border-line p-8 text-center text-ink-2">
          No hay cobros para este mes. Los cobros se generan automáticamente al cargar un{" "}
          <Link href="/panel/contratos/nuevo" className="font-semibold underline underline-offset-2">contrato</Link>.
        </p>
      ) : (
        <ul className="grid gap-4">
          {rows.map((c) => {
            const status = chargeStatus(c, today);
            const remaining = c.amount_cents - c.paid_cents;
            const links = reminderLinks(c, agency.name);
            return (
              <li key={c.id} className="card !p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <Link href={`/panel/contratos/${c.contract_id}`} className="font-display text-lg font-semibold underline-offset-2 hover:underline">{c.address}</Link>
                    <p className="text-sm text-ink-2">{c.tenant_name} · vence el {fmtDate(c.due_date)}</p>
                  </div>
                  <div className="text-right">
                    <StatusBadge status={status} />
                    <p className="mt-1 font-semibold tabular-nums">{formatArs(c.amount_cents)}</p>
                    {c.paid_cents > 0 && status !== "pagado" && <p className="text-xs text-ink-2">Cobrado {formatArs(c.paid_cents)}</p>}
                  </div>
                </div>
                {remaining > 0 && (
                  <details className="mt-3">
                    <summary className="cursor-pointer text-sm font-semibold underline underline-offset-2">Registrar pago</summary>
                    <PaymentForm chargeId={c.id} remaining={toInput(remaining)} today={today} />
                    {status === "atrasado" && (
                      <p className="mt-3 flex flex-wrap gap-2 text-sm">
                        {links.whatsapp && <a href={links.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">Recordar por WhatsApp</a>}
                        {links.mail && <a href={links.mail} className="btn btn-ghost btn-sm">Recordar por mail</a>}
                      </p>
                    )}
                  </details>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
