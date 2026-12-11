"use client";

import { useActionState, useEffect, useRef } from "react";
import { addContactAction } from "@/app/actions/panel";
import { FormMessage, SubmitButton } from "@/components/form-bits";
import type { FormState } from "@/lib/form";

export function AddContactForm() {
  const [state, action] = useActionState<FormState, FormData>(addContactAction, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) ref.current?.reset();
  }, [state]);
  return (
    <form ref={ref} action={action} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="c-kind" className="label">Tipo</label>
          <select id="c-kind" name="kind" className="field" defaultValue="inquilino">
            <option value="inquilino">Inquilino</option>
            <option value="propietario">Propietario</option>
          </select>
        </div>
        <div>
          <label htmlFor="c-name" className="label">Nombre y apellido</label>
          <input id="c-name" name="name" required maxLength={100} autoComplete="off" className="field" />
        </div>
        <div>
          <label htmlFor="c-phone" className="label">WhatsApp / teléfono <span className="font-normal text-ink-2">(opcional)</span></label>
          <input id="c-phone" name="phone" type="tel" maxLength={25} inputMode="tel" placeholder="5491122334455" className="field" aria-describedby="c-phone-hint" />
          <p id="c-phone-hint" className="hint">Con código de país y sin espacios, para los recordatorios por WhatsApp.</p>
        </div>
        <div>
          <label htmlFor="c-email" className="label">Email <span className="font-normal text-ink-2">(opcional)</span></label>
          <input id="c-email" name="email" type="email" maxLength={160} autoComplete="off" className="field" />
        </div>
      </div>
      <FormMessage state={state} />
      <div>
        <SubmitButton pendingText="Guardando…">Agregar contacto</SubmitButton>
      </div>
    </form>
  );
}
