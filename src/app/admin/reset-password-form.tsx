"use client";

import { useActionState } from "react";
import { resetPasswordAction } from "@/app/actions/admin";
import { FormMessage, SubmitButton } from "@/components/form-bits";
import type { FormState } from "@/lib/form";

export function ResetPasswordForm({ userId }: { userId: string }) {
  const [state, action] = useActionState<FormState, FormData>(resetPasswordAction, {});
  return (
    <form
      action={action}
      className="grid gap-2"
      onSubmit={(e) => {
        if (!window.confirm("¿Generar una contraseña temporal? Se cerrarán las sesiones de este usuario.")) e.preventDefault();
      }}
    >
      <input type="hidden" name="userId" value={userId} />
      <SubmitButton pendingText="Generando…" className="btn btn-ghost btn-sm">Resetear contraseña</SubmitButton>
      <FormMessage state={state} />
    </form>
  );
}
