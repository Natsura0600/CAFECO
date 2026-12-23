"use client";

import { useActionState } from "react";
import { changePasswordAction, deleteAccountAction, updateVenueAction } from "@/app/actions/panel";
import { Field, FormMessage, SubmitButton } from "@/components/form-bits";
import type { FormState } from "@/lib/form";

export function VenueForm({
  venue,
  customBrand,
  ordersAllowed,
}: {
  venue: { name: string; description: string; whatsapp: string; accent: string; orders_enabled: boolean };
  customBrand: boolean;
  ordersAllowed: boolean;
}) {
  const [state, action] = useActionState<FormState, FormData>(updateVenueAction, {});
  return (
    <form action={action} className="card grid gap-5">
      <Field label="Nombre de la cafetería" name="name" maxLength={80} defaultValue={venue.name} />
      <div>
        <label htmlFor="f-description" className="label">Descripción <span className="font-normal text-ink-2">(opcional)</span></label>
        <textarea id="f-description" name="description" maxLength={300} defaultValue={venue.description} className="field" />
        <p className="hint">Aparece arriba de tu carta. Máximo 300 caracteres.</p>
      </div>
      <Field
        label="WhatsApp de la cafetería"
        name="whatsapp"
        type="tel"
        required={false}
        maxLength={20}
        inputMode="tel"
        defaultValue={venue.whatsapp}
        placeholder="5491122334455"
        hint="Opcional. Con código de país y sin espacios. Si lo completás, tu carta muestra un botón para consultas."
      />
      <div>
        <label className="flex items-start gap-3">
          <input type="checkbox" name="ordersEnabled" defaultChecked={venue.orders_enabled} disabled={!ordersAllowed} className="mt-1 h-5 w-5 accent-ink disabled:opacity-50" />
          <span>
            <span className="font-semibold">Recibir pedidos desde la mesa</span>
            <span className="hint block">
              {ordersAllowed ? "Tus clientes arman el pedido en la carta y te aparece al instante en tu panel, en Pedidos." : "Disponible en los planes Pro y Equipo."}
            </span>
          </span>
        </label>
      </div>
      <div>
        <label htmlFor="f-accent" className="label">Color de tu marca</label>
        <input
          id="f-accent"
          name="accent"
          type="color"
          defaultValue={venue.accent}
          disabled={!customBrand}
          className="h-11 w-24 cursor-pointer rounded-lg border-2 border-ink-2 bg-paper p-1 disabled:cursor-not-allowed disabled:opacity-50"
          aria-describedby="accent-hint"
        />
        <p id="accent-hint" className="hint">
          {customBrand ? "Se usa en el encabezado de tu carta." : "Disponible en los planes Pro y Equipo."}
        </p>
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
        if (!window.confirm("¿Seguro? Se borrará tu cuenta, tu carta y todos tus datos. No se puede deshacer.")) e.preventDefault();
      }}
    >
      <p className="text-sm">
        Esta acción elimina tu cuenta, tu carta y tu QR de forma permanente. Para confirmar, ingresá tu contraseña.
      </p>
      <Field label="Contraseña" name="password" type="password" autoComplete="current-password" maxLength={128} />
      <FormMessage state={state} />
      <div>
        <SubmitButton pendingText="Eliminando…" className="btn btn-danger">Eliminar mi cuenta</SubmitButton>
      </div>
    </form>
  );
}
