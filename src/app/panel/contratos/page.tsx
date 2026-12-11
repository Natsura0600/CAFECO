import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { daysBetween, fmtDate, todayAR } from "@/lib/dates";
import { ADJUSTMENT_LABELS, formatArs } from "@/lib/site";
import { getAgencyByUser, listContracts, nextAdjustmentDate } from "@/lib/rentals";

export const metadata: Metadata = { title: "Contratos" };

export default async function ContratosPage({ searchParams }: { searchParams: Promise<{ estado?: string }> }) {
  const user = await requireUser();
  const agency = await getAgencyByUser(user.id);
  if (!agency) return null;
  const { estado } = await searchParams;
  const status = estado === "finalizado" ? "finalizado" : "vigente";
  const contracts = await listContracts(agency.id, status);
  const today = todayAR();

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl sm:text-4xl">Contratos</h1>
        <Link href="/panel/contratos/nuevo" className="btn btn-primary">Nuevo contrato</Link>
      </div>
      <nav aria-label="Filtro" className="flex gap-2">
        <Link href="/panel/contratos" aria-current={status === "vigente" ? "page" : undefined} className={`btn btn-sm ${status === "vigente" ? "btn-primary" : "btn-ghost"}`}>Vigentes</Link>
        <Link href="/panel/contratos?estado=finalizado" aria-current={status === "finalizado" ? "page" : undefined} className={`btn btn-sm ${status === "finalizado" ? "btn-primary" : "btn-ghost"}`}>Finalizados</Link>
      </nav>

      {contracts.length === 0 ? (
        <p className="rounded-2xl border-2 border-dashed border-line p-8 text-center text-ink-2">
          {status === "vigente" ? "Todavía no tenés contratos vigentes." : "No hay contratos finalizados."}
        </p>
      ) : (
        <ul className="grid gap-3">
          {contracts.map((c) => {
            const next = nextAdjustmentDate(c);
            const d = next ? daysBetween(today, next) : null;
            return (
              <li key={c.id}>
                <Link href={`/panel/contratos/${c.id}`} className="card block !p-5 transition-colors hover:bg-cream-2">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-display text-lg font-semibold">{c.address}</p>
                      <p className="text-sm text-ink-2">
                        {c.tenant_name} · {fmtDate(c.start_date)} a {fmtDate(c.end_date)}
                      </p>
                      <p className="mt-1 text-sm text-ink-2">
                        Ajuste: {ADJUSTMENT_LABELS[c.adjustment_type]}
                        {next && (d! < 0 ? <span className="font-semibold text-danger"> · ajuste vencido</span> : ` · próximo el ${fmtDate(next)}`)}
                      </p>
                    </div>
                    <p className="font-semibold tabular-nums">{formatArs(c.current_rent_cents)}<span className="text-sm font-normal text-ink-2"> /mes</span></p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
