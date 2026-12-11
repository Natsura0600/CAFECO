"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { createContractAction } from "@/app/actions/panel";
import { FormMessage, SubmitButton } from "@/components/form-bits";
import { ADJUSTMENT_LABELS, EVERY_LABELS, type AdjustmentType } from "@/lib/site";
import type { FormState } from "@/lib/form";

interface Opt {
  id: string;
  name: string;
}

export function ContractForm({ properties, tenants }: { properties: Opt[]; tenants: Opt[] }) {
  const [state, action] = useActionState<FormState, FormData>(createContractAction, {});
  const [type, setType] = useState<AdjustmentType>("icl");

  if (properties.length === 0 || tenants.length === 0) {
    return (
      <div className="card">
        <p>Para crear un contrato necesitás al menos una propiedad libre y un inquilino cargados.</p>
        <p className="mt-3 flex flex-wrap gap-3">
          {tenants.length === 0 && <Link href="/panel/contactos" className="btn btn-ghost btn-sm">Cargar inquilino</Link>}
          {properties.length === 0 && <Link href="/panel/propiedades" className="btn btn-ghost btn-sm">Cargar propiedad</Link>}
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="card grid gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="k-prop" className="label">Propiedad</label>
          <select id="k-prop" name="propertyId" required className="field" defaultValue="">
            <option value="" disabled>Elegí una propiedad</option>
            {properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <p className="hint">Solo aparecen propiedades sin contrato vigente.</p>
        </div>
        <div>
          <label htmlFor="k-tenant" className="label">Inquilino</label>
          <select id="k-tenant" name="tenantId" required className="field" defaultValue="">
            <option value="" disabled>Elegí un inquilino</option>
            {tenants.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="k-start" className="label">Inicio del contrato</label>
          <input id="k-start" name="startDate" type="date" required className="field" />
        </div>
        <div>
          <label htmlFor="k-end" className="label">Fin del contrato</label>
          <input id="k-end" name="endDate" type="date" required className="field" />
        </div>
        <div>
          <label htmlFor="k-rent" className="label">Alquiler actual (por mes, en pesos)</label>
          <input id="k-rent" name="rent" required inputMode="decimal" placeholder="Ej: 350000" className="field" />
        </div>
        <div>
          <label htmlFor="k-due" className="label">Día de vencimiento (1 a 28)</label>
          <input id="k-due" name="dueDay" type="number" min={1} max={28} required defaultValue={10} className="field" />
        </div>
      </div>

      <fieldset className="grid gap-4 rounded-xl border-2 border-line p-4 sm:grid-cols-2">
        <legend className="px-2 font-display text-lg font-semibold">Ajuste del alquiler</legend>
        <div>
          <label htmlFor="k-type" className="label">Tipo de ajuste</label>
          <select id="k-type" name="adjustmentType" className="field" value={type} onChange={(e) => setType(e.target.value as AdjustmentType)}>
            {(Object.keys(ADJUSTMENT_LABELS) as AdjustmentType[]).map((t) => <option key={t} value={t}>{ADJUSTMENT_LABELS[t]}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="k-every" className="label">Frecuencia</label>
          <select id="k-every" name="every" className="field" defaultValue="12" disabled={type === "ninguno"}>
            {Object.entries(EVERY_LABELS).map(([n, l]) => <option key={n} value={n}>{l}</option>)}
          </select>
          {type === "ninguno" && <input type="hidden" name="every" value="12" />}
        </div>
        {type === "fijo" && (
          <div>
            <label htmlFor="k-fixed" className="label">Porcentaje fijo por ajuste</label>
            <input id="k-fixed" name="fixedPercent" required inputMode="decimal" placeholder="Ej: 12,5" className="field" />
          </div>
        )}
        <div>
          <label htmlFor="k-last" className="label">Fecha del último ajuste <span className="font-normal text-ink-2">(opcional)</span></label>
          <input id="k-last" name="lastAdjustedOn" type="date" className="field" aria-describedby="k-last-hint" />
          <p id="k-last-hint" className="hint">Si el contrato ya tuvo ajustes, la fecha del último. Si no, queda el inicio del contrato.</p>
        </div>
      </fieldset>

      <div>
        <label htmlFor="k-notes" className="label">Notas <span className="font-normal text-ink-2">(opcional)</span></label>
        <input id="k-notes" name="notes" maxLength={500} className="field" />
      </div>
      <p className="hint">Los cobros se generan desde el mes en que cargás el contrato.</p>
      <FormMessage state={state} />
      <div>
        <SubmitButton pendingText="Creando…">Crear contrato</SubmitButton>
      </div>
    </form>
  );
}
