import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/print-button";
import { requireUser } from "@/lib/auth";
import { queryOne } from "@/lib/db";
import { fmtDate, monthLabel } from "@/lib/dates";
import { formatArs } from "@/lib/site";
import { getAgencyByUser } from "@/lib/rentals";

export const metadata: Metadata = { title: "Recibo", robots: { index: false, follow: false } };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface Receipt {
  receipt_number: number;
  amount_cents: number;
  paid_on: string;
  method: string;
  note: string;
  period: string;
  charge_cents: number;
  paid_total: number;
  address: string;
  tenant_name: string;
  contract_id: string;
}

export default async function ReciboPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const user = await requireUser();
  const agency = await getAgencyByUser(user.id);
  if (!agency) notFound();
  const r = await queryOne<Receipt>(
    `select p.receipt_number, p.amount_cents, p.paid_on, p.method, p.note, ch.period, ch.amount_cents as charge_cents,
            (select coalesce(sum(x.amount_cents), 0)::int from payments x where x.charge_id = ch.id and (x.paid_on, x.receipt_number) <= (p.paid_on, p.receipt_number)) as paid_total,
            pr.address, t.name as tenant_name, c.id as contract_id
     from payments p join charges ch on ch.id = p.charge_id join contracts c on c.id = ch.contract_id
     join properties pr on pr.id = c.property_id join contacts t on t.id = c.tenant_id
     where p.id = $1 and p.agency_id = $2`,
    [id, agency.id],
  );
  if (!r) notFound();
  const balance = r.charge_cents - r.paid_total;

  return (
    <main id="contenido" className="container-x max-w-3xl py-8">
      <div className="no-print mb-6 flex flex-wrap gap-3">
        <PrintButton />
        <Link href={`/panel/contratos/${r.contract_id}`} className="btn btn-ghost">Volver al contrato</Link>
      </div>
      <article className="rounded-2xl border-2 border-ink bg-white p-8 sm:p-12" aria-label={`Recibo número ${r.receipt_number}`}>
        <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-ink pb-6">
          <div>
            <p className="font-display text-2xl font-semibold">{agency.name}</p>
            <p className="mt-1 text-sm text-ink-2">Recibo de alquiler</p>
          </div>
          <div className="text-right">
            <p className="font-display text-xl font-semibold">N° {String(r.receipt_number).padStart(6, "0")}</p>
            <p className="text-sm text-ink-2">Fecha: {fmtDate(r.paid_on)}</p>
          </div>
        </header>
        <p className="mt-8 text-lg leading-relaxed">
          Recibimos de <strong>{r.tenant_name}</strong> la suma de <strong>{formatArs(r.amount_cents)}</strong> en concepto de alquiler del mes de{" "}
          <strong>{monthLabel(r.period)}</strong> correspondiente a la propiedad ubicada en <strong>{r.address}</strong>.
        </p>
        <dl className="mt-8 grid gap-3 sm:grid-cols-2">
          <div><dt className="text-sm text-ink-2">Medio de pago</dt><dd className="font-semibold">{r.method}</dd></div>
          <div><dt className="text-sm text-ink-2">Alquiler del período</dt><dd className="font-semibold">{formatArs(r.charge_cents)}</dd></div>
          <div><dt className="text-sm text-ink-2">Pagado a la fecha</dt><dd className="font-semibold">{formatArs(r.paid_total)}</dd></div>
          <div><dt className="text-sm text-ink-2">Saldo pendiente del período</dt><dd className="font-semibold">{balance > 0 ? formatArs(balance) : "Sin saldo"}</dd></div>
        </dl>
        {r.note && <p className="mt-6 text-sm">Nota: {r.note}</p>}
        <footer className="mt-12 border-t border-line pt-6">
          <div className="mt-10 w-64 border-t border-ink pt-2 text-sm">Firma y aclaración</div>
          {agency.receipt_note && <p className="mt-8 whitespace-pre-wrap text-xs text-ink-2">{agency.receipt_note}</p>}
        </footer>
      </article>
    </main>
  );
}
