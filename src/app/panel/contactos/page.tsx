import type { Metadata } from "next";
import { deleteContactAction, regenerateShareLinkAction } from "@/app/actions/panel";
import { ConfirmButton } from "@/components/confirm-button";
import { requireUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { SITE } from "@/lib/site";
import { getAgencyByUser } from "@/lib/rentals";
import { AddContactForm } from "./forms";

export const metadata: Metadata = { title: "Contactos" };

interface Contact {
  id: string;
  kind: "propietario" | "inquilino";
  name: string;
  email: string;
  phone: string;
  share_token: string;
}

export default async function ContactosPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await requireUser();
  const agency = await getAgencyByUser(user.id);
  if (!agency) return null;
  const { error } = await searchParams;
  const contacts = await query<Contact>("select id, kind, name, email, phone, share_token from contacts where agency_id = $1 order by name", [agency.id]);
  const groups = [
    { kind: "propietario" as const, title: "Propietarios", items: contacts.filter((c) => c.kind === "propietario") },
    { kind: "inquilino" as const, title: "Inquilinos", items: contacts.filter((c) => c.kind === "inquilino") },
  ];

  return (
    <div className="grid gap-8">
      <h1 className="text-3xl sm:text-4xl">Contactos</h1>
      {error === "en-uso" && (
        <p role="alert" className="rounded-lg border-2 border-danger bg-[#f9e7e3] px-3 py-2 text-sm font-medium text-danger">
          No se puede eliminar: este inquilino tiene contratos. Eliminá o finalizá primero sus contratos.
        </p>
      )}
      <section aria-labelledby="nuevo" className="card">
        <h2 id="nuevo" className="mb-4 text-xl">Agregar contacto</h2>
        <AddContactForm />
      </section>

      {groups.map((g) => (
        <section key={g.kind} aria-labelledby={`g-${g.kind}`}>
          <h2 id={`g-${g.kind}`} className="text-2xl">{g.title} ({g.items.length})</h2>
          {g.items.length === 0 ? (
            <p className="mt-3 rounded-2xl border-2 border-dashed border-line p-6 text-center text-ink-2">Todavía no cargaste {g.title.toLowerCase()}.</p>
          ) : (
            <ul className="mt-3 grid gap-3">
              {g.items.map((c) => (
                <li key={c.id} className="card !p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold">{c.name}</p>
                      <p className="text-sm text-ink-2">{[c.phone, c.email].filter(Boolean).join(" · ") || "Sin datos de contacto"}</p>
                    </div>
                    <form action={deleteContactAction}>
                      <input type="hidden" name="id" value={c.id} />
                      <ConfirmButton message={`¿Eliminar a ${c.name}?`} ariaLabel={`Eliminar a ${c.name}`}>Eliminar</ConfirmButton>
                    </form>
                  </div>
                  {c.kind === "propietario" && (
                    <div className="mt-3 rounded-xl bg-cream-2 p-3 text-sm">
                      <p className="font-semibold">Link de cobros para el propietario</p>
                      <p className="mt-1 break-all">
                        <a href={`/p/${c.share_token}`} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{`${SITE.url}/p/${c.share_token}`}</a>
                      </p>
                      <p className="hint">Quien tenga este link ve el estado de cobros de sus propiedades. Si lo compartiste por error, generá uno nuevo.</p>
                      <form action={regenerateShareLinkAction} className="mt-2">
                        <input type="hidden" name="id" value={c.id} />
                        <ConfirmButton message="El link anterior dejará de funcionar. ¿Generar uno nuevo?" className="btn btn-ghost btn-sm">Generar link nuevo</ConfirmButton>
                      </form>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}
