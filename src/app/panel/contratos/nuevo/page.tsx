import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { countActiveContracts, getAgencyByUser, maxContractsFor } from "@/lib/rentals";
import { ContractForm } from "./contract-form";

export const metadata: Metadata = { title: "Nuevo contrato" };

export default async function NuevoContratoPage() {
  const user = await requireUser();
  const agency = await getAgencyByUser(user.id);
  if (!agency) return null;
  const [properties, tenants, used] = await Promise.all([
    query<{ id: string; name: string }>(
      `select p.id, p.address as name from properties p
       where p.agency_id = $1 and not exists (select 1 from contracts c where c.property_id = p.id and c.status = 'vigente') order by p.address`,
      [agency.id],
    ),
    query<{ id: string; name: string }>("select id, name from contacts where agency_id = $1 and kind = 'inquilino' order by name", [agency.id]),
    countActiveContracts(agency.id),
  ]);
  const max = maxContractsFor(agency);

  return (
    <div className="grid max-w-3xl gap-6">
      <div>
        <Link href="/panel/contratos" className="text-sm font-semibold underline underline-offset-2">← Volver a contratos</Link>
        <h1 className="mt-2 text-3xl sm:text-4xl">Nuevo contrato</h1>
        <p className="mt-2 text-sm text-ink-2">Contratos vigentes: {used} de {max} que incluye tu plan.</p>
      </div>
      <ContractForm properties={properties} tenants={tenants} />
    </div>
  );
}
