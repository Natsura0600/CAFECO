import type { Metadata } from "next";
import { markHandledAction } from "@/app/actions/admin";
import { query } from "@/lib/db";

export const metadata: Metadata = { title: "Mensajes" };

interface Msg {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  handled: boolean;
  created_at: Date;
}

export default async function MensajesPage() {
  const msgs = await query<Msg>("select * from contact_messages order by handled, created_at desc limit 200");
  return (
    <div className="grid gap-6">
      <h1 className="text-3xl sm:text-4xl">Mensajes de contacto</h1>
      {msgs.length === 0 ? (
        <p className="rounded-2xl border-2 border-dashed border-line p-8 text-center text-ink-2">No hay mensajes todavía.</p>
      ) : (
        <ul className="grid gap-4">
          {msgs.map((m) => (
            <li key={m.id} className={`card ${m.handled ? "opacity-60" : ""}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{m.name}</p>
                  <p className="text-sm text-ink-2">
                    <a href={`mailto:${m.email}`} className="underline underline-offset-2">{m.email}</a>
                    {m.phone && <> · <a href={`tel:${m.phone}`} className="underline underline-offset-2">{m.phone}</a></>}
                    {" · "}
                    {new Intl.DateTimeFormat("es-AR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(m.created_at))}
                  </p>
                </div>
                <form action={markHandledAction}>
                  <input type="hidden" name="id" value={m.id} />
                  <button type="submit" className="btn btn-ghost btn-sm">{m.handled ? "Marcar pendiente" : "Marcar atendido"}</button>
                </form>
              </div>
              {/* React escapa el texto: un mensaje con HTML se muestra como texto plano. */}
              <p className="mt-3 whitespace-pre-wrap">{m.message}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
