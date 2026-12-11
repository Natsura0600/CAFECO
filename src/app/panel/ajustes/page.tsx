import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { getAgencyByUser } from "@/lib/rentals";
import { AgencyForm, DeleteAccountForm, PasswordForm } from "./forms";

export const metadata: Metadata = { title: "Ajustes" };

export default async function AjustesPage() {
  const user = await requireUser();
  const agency = await getAgencyByUser(user.id);
  if (!agency) return null;
  return (
    <div className="grid max-w-2xl gap-10">
      <h1 className="text-3xl sm:text-4xl">Ajustes</h1>
      <section aria-labelledby="s-agency" className="grid gap-4">
        <h2 id="s-agency" className="text-2xl">Datos de la inmobiliaria</h2>
        <AgencyForm agency={{ name: agency.name, receiptNote: agency.receipt_note }} />
      </section>
      <section aria-labelledby="s-pass" className="grid gap-4">
        <h2 id="s-pass" className="text-2xl">Contraseña</h2>
        <PasswordForm />
      </section>
      <section aria-labelledby="s-del" className="grid gap-4">
        <h2 id="s-del" className="text-2xl">Eliminar cuenta</h2>
        <DeleteAccountForm />
      </section>
    </div>
  );
}
