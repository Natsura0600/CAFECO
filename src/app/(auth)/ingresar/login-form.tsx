"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/actions/auth";
import { Field, FormMessage, SubmitButton } from "@/components/form-bits";
import type { FormState } from "@/lib/form";

export function LoginForm() {
  const [state, action] = useActionState<FormState, FormData>(loginAction, {});
  return (
    <form action={action} className="card grid gap-5">
      <Field label="Email" name="email" type="email" autoComplete="email" inputMode="email" maxLength={160} />
      <Field label="Contraseña" name="password" type="password" autoComplete="current-password" maxLength={128} />
      <FormMessage state={state} />
      <SubmitButton pendingText="Ingresando…">Ingresar</SubmitButton>
    </form>
  );
}
