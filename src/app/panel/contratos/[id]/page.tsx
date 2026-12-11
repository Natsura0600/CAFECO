import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteContractAction, deletePaymentAction, finishContractAction } from "@/app/actions/panel";
import { ConfirmButton } from "@/components/confirm-button";
import { StatusBadge } from "@/components/status-badge";
import { requireUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { daysBetween, fmtDate, monthLabel, todayAR } from "@/lib/dates";
import { ADJUSTMENT_LABELS, EVERY_LABELS, formatArs } from "@/lib/site";
import { chargeStatus, ensureCharges, fmtPct, getAgencyByUser, getContract, nextAdjustmentDate, suggestAdjustment, type ChargeRow } from "@/lib/rentals";
import { PaymentForm } from "../../cobros/payment-form";
import { AdjustmentForm } from "./adjustment-form";

export const metadata: Metadata = { title: "Contrato" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const toInput = (cents: number) => (cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2).replace(".", ","));

interface Payment {
  id: string;
  charge_id: string;
  amount_cents: number;
  paid_on: string;
  method: string;
  receipt_number: number;
}
interface Adj {
  id: string;
  effective_from: string;
  previous_cents: number;
  new_cents: number;
  pct: number;
  basis: string;
}

export default async function ContratoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const user = await requireUser();
  const agency = await getAgencyByUser(user.id);
  if (!agency) return null;
  const contract = await getContract(agency.id, id);
  if (!contract) notFound();

  await ensureCharges(agency.id);
  const today = todayAR();
  const [charges, payments, adjustments] = await Promise.all([
    query<ChargeRow>(
      `select ch.id, ch.contract_id, ch.period, ch.due_date, ch.amount_cents,
              coalesce((select sum(p.amount_cents) from payments p where p.charge_id = ch.id), 0)::int as paid_cents,
              '' as address, '' as tenant_name, '' as tenant_phone, '' as tenant_email
       from charges ch where ch.contract_id = $1 order by ch.period desc`,
      [contract.id],
    ),
    query<Payment>("select id, charge_id, amount_cents, paid_on, method, receipt_number from payments where agency_id = $1 and charge_id in (select id from charges where contract_id = $2) order by paid_on, receipt_number", [agency.id, contract.id]),
    query<Adj>("select id, effective_from, previous_cents, new_cents, pct, basis from rent_adjustments where contract_id = $1 order by effective_from desc", [contract.id]),
  ]);

  const next = contract.status === "vigente" ? nextAdjustmentDate(contract) : null;
  const defaultDate = next ?? today;
  const suggestion = contract.status === "vigente" && contract.adjustment_type !== "ninguno" ? await suggestAdjustment(contract, defaultDate) : null;
  const daysToNext = next ? daysBetween(today, next) : null;

  return (
    <div className="grid gap-8">
      <div>
        <Link href="/panel/contratos" className="text-sm font-semibold underline underline-offset-2">← Contratos</Link>
        <h1 className="mt-2 text-3xl sm:text-4xl">{contract.address}</h1>
        <p className="mt-1 text-ink-2">
          Inquilino: <strong className="text-ink">{contract.tenant_name}</strong>
          {contract.status === "finalizado" && <span className="ml-2 rounded-full border-2 border-ink-2 px-2 py-0.5 text-xs font-bold">Finalizado</span>}
        </p>
      </div>

      <section aria-labelledby="datos" className="card">
        <h2 id="datos" className="sr-only">Datos del contrato</h2>
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Alquiler actual", `${formatArs(contract.current_rent_cents)} /mes`],
            ["Vigencia", `${fmtDate(contract.start_date)} a ${fmtDate(contract.end_date)}`],
            ["Vencimiento mensual", `Día ${contract.due_day}`],
            ["Ajuste", contract.adjustment_type === "ninguno" ? "Sin ajuste" : `${ADJUSTMENT_LABELS[contract.adjustment_type]} · ${EVERY_LABELS[contract.adjustment_every_months].toLowerCase()}`],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-sm text-ink-2">{k}</dt>
              <dd className="mt-0.5 font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
        {contract.notes && <p className="mt-4 text-sm text-ink-2">Notas: {contract.notes}</p>}
      </section>

      {contract.status === "vigente" && (
        <section aria-labelledby="ajuste" className="card">
          <h2 id="ajuste" className="text-xl">Ajuste del alquiler</h2>
          {next ? (
            <p className="mt-2">
              Último ajuste: <strong>{fmtDate(contract.last_adjusted_on)}</strong>. Próximo ajuste:{" "}
              <strong>{fmtDate(next)}</strong>
              {daysToNext! < 0 ? <span className="font-semibold text-danger"> (vencido hace {-daysToNext!} días)</span> : daysToNext === 0 ? " (hoy)" : ` (en ${daysToNext} días)`}.
            </p>
          ) : (
            <p className="mt-2 text-ink-2">Este contrato no tiene más ajustes programados. Podés aplicar uno manual cuando lo necesites.</p>
          )}
          {suggestion?.pct != null ? (
            <p className="mt-3 rounded-lg border-2 border-ok bg-[#e5f1e6] px-3 py-2 text-sm text-ok">
              <strong>Sugerido: {fmtPct(suggestion.pct)}</strong> → nuevo alquiler {formatArs(Math.round(contract.current_rent_cents * (1 + suggestion.pct / 100)))}. {suggestion.detail}
            </p>
          ) : (
            suggestion?.missing && <p role="status" className="mt-3 rounded-lg border-2 border-[#8a6d00] bg-[#fff3c4] px-3 py-2 text-sm text-[#3d3000]">{suggestion.missing}</p>
          )}
          <AdjustmentForm
            contractId={contract.id}
            defaultDate={defaultDate}
            suggestedPct={suggestion?.pct != null ? suggestion.pct.toFixed(2).replace(".", ",") : ""}
            basis={suggestion?.pct != null ? suggestion.detail : "Cargado a mano"}
            currentLabel={formatArs(contract.current_rent_cents)}
          />
          <p className="hint mt-3">
            El cálculo usa los índices cargados en la plataforma y es una ayuda: verificalo contra lo que establece tu contrato antes de confirmar.
          </p>
          {adjustments.length > 0 && (
            <div className="mt-6">
              <h3 className="text-lg">Historial de ajustes</h3>
              <ul className="mt-2 divide-y divide-line text-sm">
                {adjustments.map((a) => (
                  <li key={a.id} className="py-2">
                    <strong>{fmtDate(a.effective_from)}</strong>: {formatArs(a.previous_cents)} → {formatArs(a.new_cents)} ({fmtPct(Number(a.pct))})
                    {a.basis && <span className="block text-ink-2">{a.basis}</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      <section aria-labelledby="cobros" className="card">
        <h2 id="cobros" className="text-xl">Cobros</h2>
        {charges.length === 0 ? (
          <p className="mt-3 text-ink-2">Todavía no hay cobros generados.</p>
        ) : (
          <ul className="mt-4 divide-y divide-line">
            {charges.map((c) => {
              const status = chargeStatus(c, today);
              const remaining = c.amount_cents - c.paid_cents;
              const pays = payments.filter((p) => p.charge_id === c.id);
              return (
                <li key={c.id} className="py-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold capitalize">{monthLabel(c.period)}</p>
                      <p className="text-sm text-ink-2">Vence el {fmtDate(c.due_date)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={status} />
                      <span className="font-semibold tabular-nums">{formatArs(c.amount_cents)}</span>
                    </div>
                  </div>
                  {pays.length > 0 && (
                    <ul className="mt-2 grid gap-1 text-sm">
                      {pays.map((p) => (
                        <li key={p.id} className="flex flex-wrap items-center justify-between gap-2">
                          <span>
                            {fmtDate(p.paid_on)} · {p.method} · <span className="tabular-nums">{formatArs(p.amount_cents)}</span>
                          </span>
                          <span className="flex items-center gap-2">
                            <Link href={`/recibo/${p.id}`} target="_blank" className="font-semibold underline underline-offset-2">Recibo N° {String(p.receipt_number).padStart(6, "0")}</Link>
                            <form action={deletePaymentAction}>
                              <input type="hidden" name="id" value={p.id} />
                              <ConfirmButton message="¿Anular este pago? Se borra también su recibo." className="text-danger underline underline-offset-2" ariaLabel={`Anular el pago del ${fmtDate(p.paid_on)}`}>Anular</ConfirmButton>
                            </form>
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {remaining > 0 && contract.status === "vigente" && (
                    <details className="mt-2">
                      <summary className="cursor-pointer text-sm font-semibold underline underline-offset-2">Registrar pago</summary>
                      <PaymentForm chargeId={c.id} remaining={toInput(remaining)} today={today} />
                    </details>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="acciones" className="card">
        <h2 id="acciones" className="text-xl">Acciones</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          {contract.status === "vigente" && (
            <form action={finishContractAction}>
              <input type="hidden" name="id" value={contract.id} />
              <ConfirmButton message="¿Finalizar el contrato? Dejará de generar cobros y liberará la propiedad." className="btn btn-ghost btn-sm">Finalizar contrato</ConfirmButton>
            </form>
          )}
          <form action={deleteContractAction}>
            <input type="hidden" name="id" value={contract.id} />
            <ConfirmButton message="¿Eliminar el contrato con todos sus cobros, pagos y recibos? No se puede deshacer.">Eliminar contrato</ConfirmButton>
          </form>
        </div>
      </section>
    </div>
  );
}
