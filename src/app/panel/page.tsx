import type { Metadata } from "next";
import Link from "next/link";
import { TrackedAnchor } from "@/components/tracked-link";
import { requireUser } from "@/lib/auth";
import { fmtDate, monthLabel, todayAR } from "@/lib/dates";
import { reminderLinks } from "@/lib/reminders";
import { PLANS, SITE, formatArs, planLabel, whatsappLink } from "@/lib/site";
import { countActiveContracts, dashboard, effectivePlan, ensureCharges, getAgencyByUser, maxContractsFor, overdueCharges, trialDaysLeft } from "@/lib/rentals";

export const metadata: Metadata = { title: "Resumen" };

export default async function PanelHome({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const user = await requireUser();
  const agency = await getAgencyByUser(user.id);
  if (!agency) return <p>No encontramos tu cuenta. Escribinos por WhatsApp para ayudarte.</p>;
  const { plan: wantedPlan } = await searchParams;

  await ensureCharges(agency.id);
  const [data, overdue, used] = await Promise.all([dashboard(agency.id), overdueCharges(agency.id), countActiveContracts(agency.id)]);
  const max = maxContractsFor(agency);
  const today = todayAR();
  const days = trialDaysLeft(agency);
  const eff = effectivePlan(agency);

  const stats = [
    { label: "Contratos vigentes", value: String(data.activeContracts), hint: `de ${max} que incluye tu plan` },
    { label: `A cobrar en ${monthLabel(today)}`, value: formatArs(data.dueThisMonthCents), hint: "total del mes" },
    { label: "Cobrado este mes", value: formatArs(data.paidThisMonthCents), hint: data.dueThisMonthCents ? `${Math.round((data.paidThisMonthCents / data.dueThisMonthCents) * 100)} % del total` : "—" },
    { label: "Atrasado", value: formatArs(data.overdueCents), hint: `${data.overdueCount} ${data.overdueCount === 1 ? "cobro" : "cobros"}`, alert: data.overdueCount > 0 },
  ];

  return (
    <div className="grid gap-8">
      <div>
        <p className="eyebrow">Hola, {user.name.split(" ")[0]}</p>
        <h1 className="mt-1 text-3xl sm:text-4xl">{agency.name}</h1>
        <p className="mt-2 text-sm text-ink-2">
          Plan: <strong className="text-ink">{planLabel(agency.plan)}</strong>
          {agency.plan_status === "prueba" && (days > 0 ? ` · te quedan ${days} ${days === 1 ? "día" : "días"} de prueba con todas las funciones` : " · la prueba terminó, ahora estás en el plan Gratis")}
          {" · "}
          {used} de {max} contratos
        </p>
      </div>

      {data.activeContracts === 0 ? (
        <section aria-labelledby="empezar" className="card">
          <h2 id="empezar" className="text-xl">Empecemos: cargá tu primer contrato</h2>
          <ol className="mt-4 grid gap-3">
            {[
              ["Agregá al propietario y al inquilino", "/panel/contactos"],
              ["Cargá la propiedad", "/panel/propiedades"],
              ["Creá el contrato con su ajuste (ICL, IPC o fijo)", "/panel/contratos/nuevo"],
            ].map(([t, href], i) => (
              <li key={t} className="flex items-center gap-3">
                <span aria-hidden="true" className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-sm font-bold text-cream">{i + 1}</span>
                <Link href={href} className="font-semibold underline underline-offset-2">{t}</Link>
              </li>
            ))}
          </ol>
        </section>
      ) : (
        <>
          <section aria-label="Resumen del mes">
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {stats.map((s) => (
                <li key={s.label} className="card !p-5">
                  <p className="text-sm text-ink-2">{s.label}</p>
                  <p className={`mt-1 font-display text-2xl font-semibold tabular-nums ${s.alert ? "text-danger" : ""}`}>{s.value}</p>
                  <p className="mt-0.5 text-xs text-ink-2">{s.hint}</p>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="atrasados" className="card">
            <h2 id="atrasados" className="text-xl">Cobros atrasados</h2>
            {overdue.length === 0 ? (
              <p className="mt-3 text-ink-2">No hay cobros atrasados. ¡Todo al día!</p>
            ) : (
              <ul className="mt-4 divide-y divide-line">
                {overdue.map((c) => {
                  const links = reminderLinks(c, agency.name);
                  return (
                    <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <div>
                        <p className="font-semibold">{c.address}</p>
                        <p className="text-sm text-ink-2">
                          {c.tenant_name} · {monthLabel(c.period)} · venció el {fmtDate(c.due_date)}
                        </p>
                        <p className="tabular-nums text-danger">Debe {formatArs(c.amount_cents - c.paid_cents)}</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {links.whatsapp && <a href={links.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">Recordar por WhatsApp</a>}
                        {links.mail && <a href={links.mail} className="btn btn-ghost btn-sm">Recordar por mail</a>}
                        <Link href={`/panel/cobros?mes=${c.period.slice(0, 7)}`} className="btn btn-primary btn-sm">Registrar pago</Link>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <section aria-labelledby="ajustes" className="card">
              <h2 id="ajustes" className="text-xl">Ajustes de alquiler próximos</h2>
              {data.adjustments.length === 0 ? (
                <p className="mt-3 text-ink-2">No hay ajustes en los próximos 30 días.</p>
              ) : (
                <ul className="mt-4 divide-y divide-line">
                  {data.adjustments.map(({ contract, date, days: d }) => (
                    <li key={contract.id} className="py-3">
                      <Link href={`/panel/contratos/${contract.id}`} className="font-semibold underline underline-offset-2">{contract.address}</Link>
                      <p className="text-sm text-ink-2">
                        {contract.tenant_name} · {d < 0 ? <span className="font-semibold text-danger">ajuste vencido hace {-d} {-d === 1 ? "día" : "días"}</span> : d === 0 ? "ajusta hoy" : `ajusta el ${fmtDate(date)} (en ${d} días)`}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            <section aria-labelledby="vencen" className="card">
              <h2 id="vencen" className="text-xl">Contratos por vencer (90 días)</h2>
              {data.expiring.length === 0 ? (
                <p className="mt-3 text-ink-2">Ningún contrato vence en los próximos 90 días.</p>
              ) : (
                <ul className="mt-4 divide-y divide-line">
                  {data.expiring.map(({ contract, days: d }) => (
                    <li key={contract.id} className="py-3">
                      <Link href={`/panel/contratos/${contract.id}`} className="font-semibold underline underline-offset-2">{contract.address}</Link>
                      <p className="text-sm text-ink-2">
                        {contract.tenant_name} · {d < 0 ? <span className="font-semibold text-danger">venció el {fmtDate(contract.end_date)}</span> : `vence el ${fmtDate(contract.end_date)} (en ${d} días)`}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}

      {agency.plan_status !== "activo" && (
        <section aria-labelledby="planes" className="card">
          <h2 id="planes" className="text-xl">Activá tu plan</h2>
          <p className="mt-2 max-w-2xl text-ink-2">
            Elegí un plan y escribinos por WhatsApp con el mensaje ya armado. Coordinamos el pago y lo activamos. Hoy estás usando el plan {planLabel(eff)}.
          </p>
          <ul className="mt-5 grid gap-4 md:grid-cols-3">
            {PLANS.filter((p) => p.id !== "gratis").map((p) => (
              <li key={p.id} className={`rounded-xl border-2 p-4 ${wantedPlan === p.id ? "border-ink bg-cream-2" : "border-line"}`}>
                <p className="font-display text-lg font-semibold">{p.name}</p>
                <p className="tabular-nums">{formatArs(p.priceArs * 100)} /mes · hasta {p.maxContracts} contratos</p>
                <TrackedAnchor
                  href={whatsappLink(`Hola ${SITE.brand}! Quiero activar el plan ${p.name} de ${SITE.product} para "${agency.name}". Mi email es ${user.email}.`)}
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
