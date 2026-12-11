"use client";

import Link from "next/link";
import { useActionState, useEffect } from "react";
import { contactAction } from "@/app/actions/contact";
import { Field, FormMessage, Honeypot, SubmitButton } from "@/components/form-bits";
import { track } from "@/components/consent";
import type { FormState } from "@/lib/form";

export function ContactForm() {
  const [state, action] = useActionState<FormState, FormData>(contactAction, {});

  useEffect(() => {
    if (state.ok) track("envio_formulario_contacto");
  }, [state.ok]);

  if (state.ok) {
    return (
      <div role="status" className="card">
        <h2 className="text-2xl">¡Gracias! Recibimos tu mensaje</h2>
        <p className="mt-2 text-ink-2">Te respondemos por email lo antes posible.</p>
      </div>
    );
  }

  return (
    <form action={action} className="card relative grid gap-5" noValidate={false}>
      <Honeypot />
      <Field label="Nombre" name="name" autoComplete="name" maxLength={80} />
      <Field label="Email" name="email" type="email" autoComplete="email" maxLength={160} inputMode="email" />
      <Field label="Teléfono o WhatsApp" name="phone" type="tel" required={false} autoComplete="tel" maxLength={30} inputMode="tel" />
      <div>
        <label htmlFor="f-message" className="label">Mensaje</label>
        <textarea id="f-message" name="message" required minLength={10} maxLength={2000} className="field" />
      </div>
      <div className="flex items-start gap-3">
        <input id="f-consent" name="consent" type="checkbox" required className="mt-1 h-5 w-5 shrink-0 accent-ink" />
        <label htmlFor="f-consent" className="text-sm">
          Acepto que usen mis datos para responder esta consulta, según la{" "}
          <Link href="/legal/privacidad" className="font-semibold underline underline-offset-2">política de privacidad</Link>.
        </label>
      </div>
      <FormMessage state={state} />
      <SubmitButton pendingText="Enviando…">Enviar mensaje</SubmitButton>
    </form>
  );
}
