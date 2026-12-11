"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signupAction } from "@/app/actions/auth";
import { Field, FormMessage, Honeypot, SubmitButton } from "@/components/form-bits";
import type { FormState } from "@/lib/form";

export function SignupForm({ plan }: { plan: string }) {
  const [state, action] = useActionState<FormState, FormData>(signupAction, {});
  return (
    <form action={action} className="card relative grid gap-5">
      <Honeypot />
      <input type="hidden" name="plan" value={plan} />
      <Field label="Tu nombre" name="name" autoComplete="name" maxLength={80} />
      <Field label="Nombre de tu inmobiliaria" name="agencyName" autoComplete="organization" maxLength={100} placeholder="Ej: Inmobiliaria Del Parque" />
      <Field label="Email" name="email" type="email" autoComplete="email" maxLength={160} inputMode="email" />
      <Field
        label="Contraseña"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={10}
        maxLength={128}
        hint="Mínimo 10 caracteres."
      />
      <div className="flex items-start gap-3">
        <input id="f-terms" name="terms" type="checkbox" required className="mt-1 h-5 w-5 shrink-0 accent-ink" />
        <label htmlFor="f-terms" className="text-sm">
          Acepto los{" "}
          <Link href="/legal/terminos" target="_blank" className="font-semibold underline underline-offset-2">términos y condiciones</Link> y la{" "}
          <Link href="/legal/privacidad" target="_blank" className="font-semibold underline underline-offset-2">política de privacidad</Link>.
        </label>
      </div>
      <FormMessage state={state} />
      <SubmitButton pendingText="Creando tu cuenta…">Crear mi cuenta gratis</SubmitButton>
    </form>
  );
}
