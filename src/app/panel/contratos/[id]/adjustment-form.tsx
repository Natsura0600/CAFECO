"use client";

import { useActionState } from "react";
import { applyAdjustmentAction } from "@/app/actions/panel";
import { FormMessage, SubmitButton } from "@/components/form-bits";
import type { FormState } from "@/lib/form";

export function AdjustmentForm({
  contractId,
  defaultDate,
  suggestedPct,
  basis,
  currentLabel,
}: {
  contractId: string;
  defaultDate: string;
  suggestedPct: string;
  basis: string;
  currentLabel: string;
}) {
  const [state, action] = useActionState<FormState, FormData>(applyAdjustmentAction, {});
  return (
    <form action={action} className="mt-4 grid gap-4 rounded-xl bg-cream-2 p-4">
      <input type="hidden" name="contractId" value={contractId} />
      <input type="hidden" name="basis" value={basis} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="a-date" className="label">Vigente desde</label>
          <input id="a-date" name="effectiveDate" type="date" required defaultValue={defaultDate} className="field" />
        </div>
        <div>
          <label htmlFor="a-pct" className="label">Porcentaje de aumento (%)</label>
          <input id="a-pct" name="percent" required inputMode="decimal" defaultValue={suggestedPct} placeholder="Ej: 12,5" className="field" />
        </div>
      </div>
      <p className="hint">
        El alquiler actual es {currentLabel}. El nuevo monto se calcula sobre ese valor y se aplica a los cobros de ese mes en adelante que todavía no tengan pagos. Revisá el porcentaje antes de confirmar.
      </p>
      <FormMessage state={state} />
      <div>
        <SubmitButton pendingText="Aplicando…" className="btn btn-primary btn-sm">Aplicar ajuste</SubmitButton>
      </div>
    </form>
  );
}
