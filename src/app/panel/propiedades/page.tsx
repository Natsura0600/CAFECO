import type { Metadata } from "next";
import Link from "next/link";
import { deletePropertyAction } from "@/app/actions/panel";
import { ConfirmButton } from "@/components/confirm-button";
import { requireUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { getAgencyByUser } from "@/lib/rentals";
import { AddPropertyForm } from "./forms";

export const metadata: Metadata = { title: "Propiedades" };

interface Row {
  id: string;
  address: string;
  notes: string;
  owner_name: string | null;
  contract_id: string | null;
  tenant_name: string | null;
}

export default async function PropiedadesPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await requireUser();
  const agency = await getAgencyByUser(user.id);
  if (!agency) return null;
  const { error } = await searchParams;
  const [owners, rows] = await Promise.all([
    query<{ id: string; name: string }>("select id, name from contacts where agency_id = $1 and kind = 'propietario' order by name", [agency.id]),
    query<Row>(
      `select p.id, p.address, p.notes, o.name as owner_name, c.id as contract_id, t.name as tenant_name
       from properties p
       left join contacts o on o.id = p.owner_id
       left join contracts c on c.property_id = p.id and c.status = 'vigente'
       left join contacts t on t.id = c.tenant_id
       where p.agency_id = $1 order by p.address`,
      [agency.id],
    ),
  ]);

  return (
    <div className="grid gap-8">
      <h1 className="text-3xl sm:text-4xl">Propiedades</h1>
      {error === "en-uso" && (
        <p role="alert" className="rounded-lg border-2 border-danger bg-[#f9e7e3] px-3 py-2 text-sm font-medium text-danger">
          No se puede eliminar: la propiedad tiene contratos. Eliminá primero sus contratos.
        </p>
      )}
      <section aria-labelledby="nueva" className="card">
        <h2 id="nueva" className="mb-4 text-xl">Agregar propiedad</h2>
        {owners.length === 0 && (
          <p className="mb-4 text-sm text-ink-2">
            Tip: primero cargá al propietario en <Link href="/panel/contactos" className="font-semibold underline underline-offset-2">Contactos</Link> para poder asignarlo.
          </p>
        )}
        <AddPropertyForm owners={owners} />
      </section>

      {rows.length === 0 ? (
        <p className="rounded-2xl border-2 border-dashed border-line p-8 text-center text-ink-2">Todavía no cargaste propiedades.</p>
      ) : (
        <ul className="grid gap-3">
          {rows.map((r) => (
            <li key={r.id} className="card !p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-display text-lg font-semibold">{r.address}</p>
                  <p className="text-sm text-ink-2">
                    Propietario: {r.owner_name ?? "sin asignar"} · {r.contract_id ? (
                      <>
                        Alquilada a {r.tenant_name} (<Link href={`/panel/contratos/${r.contract_id}`} className="font-semibold underline underline-offset-2">ver contrato</Link>)
                      </>
                    ) : (
                      <>Sin contrato vigente (<Link href="/panel/contratos/nuevo" className="font-semibold underline underline-offset-2">crear contrato</Link>)</>
                    )}
                  </p>
                  {r.notes && <p className="mt-1 text-sm">{r.notes}</p>}
                </div>
                <form action={deletePropertyAction}>
                  <input type="hidden" name="id" value={r.id} />
                  <ConfirmButton message={`¿Eliminar la propiedad ${r.address}?`} ariaLabel={`Eliminar ${r.address}`}>Eliminar</ConfirmButton>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
