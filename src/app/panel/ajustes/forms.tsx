"use client";

import { useActionState } from "react";
import { changePasswordAction, deleteAccountAction, updateAgencyAction } from "@/app/actions/panel";
import { Field, FormMessage, SubmitButton } from "@/components/form-bits";
import type { FormState } from "@/lib/form";

export function AgencyForm({ agency }: { agency: { name: string; receiptNote: string } }) {
  const [state, action] = useActionState<FormState, FormData>(updateAgencyAction, {});
  return (
    <form action={action} className="card grid gap-5">
      <Field label="Nombre de tu inmobiliaria" name="name" maxLength={100} defaultValue={agency.name} />
      <div>
        <label htmlFor="f-receiptNote" className="label">Texto al pie de los recibos <span className="font-normal text-ink-2">(opcional)</span></label>
        <textarea id="f-receiptNote" name="receiptNote" maxLength={300} defaultValue={agency.receiptNote} className="field" />
        <p className="hint">Por ejemplo: dirección, teléfono, CUIT y matrícula. Aparece en todos los recibos.</p>
      </div>
      <FormMessage state={state} />
      <div>
        <SubmitButton pendingText="Guardando…">Guardar cambios</SubmitButton>
      </div>
    </form>
  );
}

export function PasswordForm() {
  const [state, action] = useActionState<FormState, FormData>(changePasswordAction, {});
  return (
    <form action={action} className="card grid gap-5">
      <Field label="Contraseña actual" name="current" type="password" autoComplete="current-password" maxLength={128} />
      <Field label="Nueva contraseña" name="next" type="password" autoComplete="new-password" minLength={10} maxLength={128} hint="Mínimo 10 caracteres." />
      <FormMessage state={state} />
      <div>
        <SubmitButton pendingText="Guardando…">Cambiar contraseña</SubmitButton>
      </div>
    </form>
  );
}

export function DeleteAccountForm() {
  const [state, action] = useActionState<FormState, FormData>(deleteAccountAction, {});
  return (
    <form
      action={action}
      className="card grid gap-5 border-danger"
      onSubmit={(e) => {
        if (!window.confirm("¿Seguro? Se borrará tu cuenta y TODOS tus datos: contratos, cobros, pagos y recibos. No se puede deshacer.")) e.preventDefault();
      }}
    >
      <p className="text-sm">Esta acción elimina tu cuenta y todos tus datos de forma permanente. Para confirmar, ingresá tu contraseña.</p>
      <Field label="Contraseña" name="password" type="password" autoComplete="current-password" maxLength={128} />
      <FormMessage state={state} />
      <div>
        <SubmitButton pendingText="Eliminando…" className="btn btn-danger">Eliminar mi cuenta</SubmitButton>
      </div>
    </form>
  );
}
