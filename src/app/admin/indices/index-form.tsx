"use client";

import { useActionState } from "react";
import { saveIndexAction } from "@/app/actions/admin";
import { FormMessage, SubmitButton } from "@/components/form-bits";
import type { FormState } from "@/lib/form";

export function IndexForm() {
  const [state, action] = useActionState<FormState, FormData>(saveIndexAction, {});
  return (
    <form action={action} className="card grid gap-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="i-kind" className="label">Índice</label>
          <select id="i-kind" name="kind" className="field" defaultValue="icl">
            <option value="icl">ICL (valor diario)</option>
            <option value="ipc">IPC (variación mensual %)</option>
          </select>
        </div>
        <div>
          <label htmlFor="i-date" className="label">Fecha (para IPC, cualquier día del mes)</label>
          <input id="i-date" name="date" type="date" required className="field" />
        </div>
        <div>
          <label htmlFor="i-value" className="label">Valor</label>
          <input id="i-value" name="value" required inputMode="decimal" placeholder="ICL: 21,4567 · IPC: 2,5" className="field" />
          <p className="hint">Usá coma para los decimales.</p>
        </div>
      </div>
      <FormMessage state={state} />
      <div>
        <SubmitButton pendingText="Guardando…">Guardar valor</SubmitButton>
      </div>
    </form>
  );
}
