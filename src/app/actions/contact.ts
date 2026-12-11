"use server";

import { query } from "@/lib/db";
import { allow, clientIp } from "@/lib/rate-limit";
import { contactSchema } from "@/lib/validation";
import { text, type FormState } from "@/lib/form";

export async function contactAction(_prev: FormState, fd: FormData): Promise<FormState> {
  // Honeypot: respondemos "ok" para no darle pistas al bot.
  if (text(fd, "website")) return { ok: true };

  const ip = await clientIp();
  if (!(await allow(`contact:${ip}`, 5, 3600))) {
    return { error: "Enviaste varios mensajes seguidos. Probá de nuevo en un rato o escribinos por WhatsApp." };
  }

  const parsed = contactSchema.safeParse({
    name: text(fd, "name"),
    email: text(fd, "email"),
    phone: text(fd, "phone"),
    message: text(fd, "message"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (text(fd, "consent") !== "on") return { error: "Tenés que aceptar la política de privacidad para enviar el mensaje." };

  const { name, email, phone, message } = parsed.data;
  await query("insert into contact_messages (name, email, phone, message) values ($1, $2, $3, $4)", [
    name,
    email,
    phone,
    message,
  ]);
  return { ok: true };
}
