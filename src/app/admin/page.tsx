import type { Metadata } from "next";
import { setPlanAction } from "@/app/actions/admin";
import { query } from "@/lib/db";
import { PLANS, planLabel } from "@/lib/site";
import { ResetPasswordForm } from "./reset-password-form";

export const metadata: Metadata = { title: "Cuentas" };

interface Row {
  user_id: string;
  email: string;
  name: string;
  role: string;
  created_at: Date;
  venue_id: string;
  slug: string;
  venue_name: string;
  plan: string;
  plan_status: string;
  trial_ends_at: Date;
  items: string;
}

const fmt = (d: Date) => new Intl.DateTimeFormat("es-AR", { dateStyle: "medium" }).format(new Date(d));

export default async function AdminPage() {
  const rows = await query<Row>(
    `select u.id as user_id, u.email, u.name, u.role, u.created_at,
            v.id as venue_id, v.slug, v.name as venue_name, v.plan, v.plan_status, v.trial_ends_at,
            (select count(*) from items i where i.venue_id = v.id)::text as items
     from users u join venues v on v.user_id = u.id
     order by u.created_at desc limit 200`,
  );
  const active = rows.filter((r) => r.plan_status === "activo").length;

  return (
    <div className="grid gap-8">
      <div>
        <h1 className="text-3xl sm:text-4xl">Cuentas</h1>
        <p className="mt-2 text-ink-2">
          {rows.length} cuentas · {active} con plan activo
        </p>
      </div>

      {rows.length === 0 ? (
        <p className="rounded-2xl border-2 border-dashed border-line p-8 text-center text-ink-2">Todavía no hay cuentas registradas.</p>
      ) : (
        <ul className="grid gap-4">
          {rows.map((r) => (
            <li key={r.user_id} className="card">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-display text-xl font-semibold">{r.venue_name}</p>
                  <p className="text-sm text-ink-2">
                    {r.name} · {r.email} · alta {fmt(r.created_at)}
                  </p>
                  <p className="mt-1 text-sm">
                    <a href={`/c/${r.slug}`} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">/c/{r.slug}</a>
                    {" · "}{r.items} productos · plan <strong>{planLabel(r.plan as never)}</strong> ({r.plan_status}, prueba hasta {fmt(r.trial_ends_at)})
                    {r.role === "admin" && <span className="ml-2 rounded bg-ink px-2 py-0.5 text-xs font-bold text-cream">ADMIN</span>}
                  </p>
                </div>
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-[1fr_auto]">
                <form action={setPlanAction} className="flex flex-wrap items-end gap-3">
                  <input type="hidden" name="venueId" value={r.venue_id} />
                  <div>
                    <label htmlFor={`plan-${r.venue_id}`} className="label">Plan</label>
                    <select id={`plan-${r.venue_id}`} name="plan" defaultValue={r.plan} className="field">
                      <option value="prueba">Prueba</option>
                      {PLANS.map((p) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor={`st-${r.venue_id}`} className="label">Estado</label>
                    <select id={`st-${r.venue_id}`} name="status" defaultValue={r.plan_status} className="field">
                      <option value="prueba">En prueba</option>
                      <option value="activo">Activo (pagó)</option>
                      <option value="vencido">Vencido</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor={`ext-${r.venue_id}`} className="label">Extender prueba (días)</label>
                    <input id={`ext-${r.venue_id}`} name="extendDays" type="number" min={0} max={365} defaultValue={0} className="field w-28" />
                  </div>
                  <button type="submit" className="btn btn-primary btn-sm">Guardar</button>
                </form>
                <ResetPasswordForm userId={r.user_id} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
