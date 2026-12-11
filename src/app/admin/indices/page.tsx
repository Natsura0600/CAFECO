import type { Metadata } from "next";
import { deleteIndexAction } from "@/app/actions/admin";
import { ConfirmButton } from "@/components/confirm-button";
import { query } from "@/lib/db";
import { fmtDate, monthLabel } from "@/lib/dates";
import { IndexForm } from "./index-form";

export const metadata: Metadata = { title: "Índices" };

interface V {
  kind: "icl" | "ipc";
  on_date: string;
  value: number;
}

export default async function IndicesPage() {
  const [icl, ipc] = await Promise.all([
    query<V>("select kind, on_date, value from index_values where kind = 'icl' order by on_date desc limit 40"),
    query<V>("select kind, on_date, value from index_values where kind = 'ipc' order by on_date desc limit 36"),
  ]);
  const fmtNum = (n: number) => new Intl.NumberFormat("es-AR", { maximumFractionDigits: 6 }).format(Number(n));

  return (
    <div className="grid gap-8">
      <div>
        <h1 className="text-3xl sm:text-4xl">Índices de ajuste</h1>
        <p className="mt-2 max-w-2xl text-ink-2">
          Estos valores se comparten con todas las cuentas y alimentan el cálculo sugerido de los ajustes. El ICL lo publica el BCRA y el IPC el INDEC:
          copiá los valores desde la fuente oficial.
        </p>
      </div>
      <IndexForm />
      <div className="grid gap-6 lg:grid-cols-2">
        {[
          { title: "ICL", rows: icl, label: (r: V) => fmtDate(r.on_date), val: (r: V) => fmtNum(r.value) },
          { title: "IPC mensual", rows: ipc, label: (r: V) => monthLabel(r.on_date), val: (r: V) => `${fmtNum(r.value)} %` },
        ].map((t) => (
          <section key={t.title} aria-labelledby={`t-${t.title}`} className="card">
            <h2 id={`t-${t.title}`} className="text-xl">{t.title}</h2>
            {t.rows.length === 0 ? (
              <p className="mt-3 text-ink-2">Todavía no cargaste valores.</p>
            ) : (
              <ul className="mt-3 divide-y divide-line text-sm">
                {t.rows.map((r) => (
                  <li key={`${r.kind}${r.on_date}`} className="flex items-center justify-between gap-3 py-2">
                    <span className="capitalize">{t.label(r)}</span>
                    <span className="flex items-center gap-3">
                      <span className="font-semibold tabular-nums">{t.val(r)}</span>
                      <form action={deleteIndexAction}>
                        <input type="hidden" name="kind" value={r.kind} />
                        <input type="hidden" name="date" value={r.on_date} />
                        <ConfirmButton message="¿Borrar este valor?" className="text-danger underline underline-offset-2" ariaLabel={`Borrar valor del ${r.on_date}`}>Borrar</ConfirmButton>
                      </form>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
