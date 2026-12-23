import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { getVenueByUser, limitsFor } from "@/lib/venues";
import { DeleteAccountForm, PasswordForm, VenueForm } from "./forms";

export const metadata: Metadata = { title: "Ajustes" };

export default async function AjustesPage() {
  const user = await requireUser();
  const venue = await getVenueByUser(user.id);
  if (!venue) return null;
  return (
    <div className="grid max-w-2xl gap-10">
      <h1 className="text-3xl sm:text-4xl">Ajustes</h1>
      <section aria-labelledby="s-local" className="grid gap-4">
        <h2 id="s-local" className="text-2xl">Datos de la cafetería</h2>
        <VenueForm
          venue={{ name: venue.name, description: venue.description, whatsapp: venue.whatsapp, accent: venue.accent, orders_enabled: venue.orders_enabled }}
          customBrand={limitsFor(venue).customBrand}
          ordersAllowed={limitsFor(venue).orders}
        />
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
