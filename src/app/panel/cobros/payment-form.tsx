"use client";

import { useActionState } from "react";
import { registerPaymentAction } from "@/app/actions/panel";
import { FormMessage, SubmitButton } from "@/components/form-bits";
import { PAYMENT_METHODS } from "@/lib/site";
import type { FormState } from "@/lib/form";

export function PaymentForm({ chargeId, remaining, today }: { chargeId: string; remaining: string; today: string }) {
  const [state, action] = useActionState<FormState, FormData>(registerPaymentAction, {});
  const id = `pay-${chargeId}`;
  return (
    <form action={action} className="mt-3 grid gap-3 rounded-xl bg-cream-2 p-4">
      <input type="hidden" name="chargeId" value={chargeId} />
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor={`${id}-a`} className="label">Monto cobrado</label>
          <input id={`${id}-a`} name="amount" required inputMode="decimal" defaultValue={remaining} className="field" />
        </div>
        <div>
          <label htmlFor={`${id}-d`} className="label">Fecha de pago</label>
          <input id={`${id}-d`} name="paidOn" type="date" required defaultValue={today} className="field" />
        </div>
        <div>
          <label htmlFor={`${id}-m`} className="label">Medio de pago</label>
          <select id={`${id}-m`} name="method" className="field" defaultValue="Efectivo">
            {PAYMENT_METHODS.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor={`${id}-n`} className="label">Nota <span className="font-normal text-ink-2">(opcional)</span></label>
        <input id={`${id}-n`} name="note" maxLength={200} className="field" />
      </div>
      <FormMessage state={state} />
      <div>
        <SubmitButton pendingText="Guardando…" className="btn btn-primary btn-sm">Registrar pago</SubmitButton>
      </div>
    </form>
  );
}
