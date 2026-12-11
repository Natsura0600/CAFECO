"use client";

import { useActionState, useEffect, useRef } from "react";
import { addPropertyAction } from "@/app/actions/panel";
import { FormMessage, SubmitButton } from "@/components/form-bits";
import type { FormState } from "@/lib/form";

export function AddPropertyForm({ owners }: { owners: { id: string; name: string }[] }) {
  const [state, action] = useActionState<FormState, FormData>(addPropertyAction, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) ref.current?.reset();
  }, [state]);
  return (
    <form ref={ref} action={action} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="p-address" className="label">Dirección</label>
          <input id="p-address" name="address" required maxLength={160} placeholder="Ej: Mitre 345, 2º B, Luján" className="field" />
        </div>
        <div>
          <label htmlFor="p-owner" className="label">Propietario <span className="font-normal text-ink-2">(opcional)</span></label>
          <select id="p-owner" name="ownerId" className="field" defaultValue="">
            <option value="">Sin asignar</option>
            {owners.map((o) => (
              <option key={o.id} value={o.id}>{o.name}</option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="p-notes" className="label">Notas <span className="font-normal text-ink-2">(opcional)</span></label>
        <input id="p-notes" name="notes" maxLength={500} className="field" />
      </div>
      <FormMessage state={state} />
      <div>
        <SubmitButton pendingText="Guardando…">Agregar propiedad</SubmitButton>
      </div>
    </form>
  );
}
