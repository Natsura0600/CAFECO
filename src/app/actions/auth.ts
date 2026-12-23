"use server";

import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { query, queryOne } from "@/lib/db";
import { createSession, destroySession } from "@/lib/auth";
import { allow, clientIp } from "@/lib/rate-limit";
import { loginSchema, signupSchema, slugify } from "@/lib/validation";
import { text, type FormState } from "@/lib/form";
import { SITE } from "@/lib/site";

// Hash falso para igualar el tiempo de respuesta cuando el email no existe.
const DUMMY_HASH = "$2b$12$C6UzMDM.H6dfI/f/IKcEeO5B5zq6f0o3GZ4oFWx2R4X5Q8Hq1m9Q.";
const PLAN_IDS = ["esencial", "pro", "equipo"];

export async function signupAction(_prev: FormState, fd: FormData): Promise<FormState> {
  // Honeypot: un humano nunca completa este campo oculto.
  if (text(fd, "website")) return { error: "No pudimos crear la cuenta. Probá de nuevo." };

  const ip = await clientIp();
  if (!(await allow(`signup:${ip}`, 5, 3600))) {
    return { error: "Hiciste demasiados intentos. Esperá un rato y probá de nuevo." };
  }

  const parsed = signupSchema.safeParse({
    name: text(fd, "name"),
    email: text(fd, "email"),
    password: text(fd, "password"),
    venueName: text(fd, "venueName"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (text(fd, "terms") !== "on") return { error: "Tenés que aceptar los términos y la política de privacidad." };

  const { name, email, password, venueName } = parsed.data;
  if (await queryOne("select 1 from users where email = $1", [email])) {
    return { error: "Ya existe una cuenta con ese email. Probá ingresar." };
  }

  const passwordHash = await bcrypt.hash(password, 12);
  let userId: string;
  try {
    const user = await queryOne<{ id: string }>(
      "insert into users (email, name, password_hash) values ($1, $2, $3) returning id",
      [email, name, passwordHash],
    );
    userId = user!.id;
  } catch (e) {
    if ((e as { code?: string }).code === "23505") return { error: "Ya existe una cuenta con ese email. Probá ingresar." };
    throw e;
  }

  // Slug unico: nombre + sufijo aleatorio corto.
  for (let attempt = 0; attempt < 5; attempt++) {
    const slug = `${slugify(venueName)}-${randomBytes(2).toString("hex")}`;
    const rows = await query(
      `insert into venues (user_id, slug, name, trial_ends_at)
       values ($1, $2, $3, now() + make_interval(days => $4)) on conflict (slug) do nothing returning id`,
      [userId, slug, venueName, SITE.trialDays],
    );
    if (rows.length) break;
    if (attempt === 4) return { error: "No pudimos crear tu carta. Probá de nuevo." };
  }

  await createSession(userId);
  const plan = text(fd, "plan");
  redirect(PLAN_IDS.includes(plan) ? `/panel?plan=${plan}` : "/panel");
}

export async function loginAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse({ email: text(fd, "email"), password: text(fd, "password") });
  if (!parsed.success) return { error: "Email o contraseña incorrectos." };
  const { email, password } = parsed.data;

  const ip = await clientIp();
  if (!(await allow(`login-ip:${ip}`, 20, 900)) || !(await allow(`login-email:${email}`, 8, 900))) {
    return { error: "Demasiados intentos. Esperá 15 minutos y probá de nuevo." };
  }

  const user = await queryOne<{ id: string; password_hash: string }>(
    "select id, password_hash from users where email = $1",
    [email],
  );
  const valid = await bcrypt.compare(password, user?.password_hash ?? DUMMY_HASH);
  if (!user || !valid) return { error: "Email o contraseña incorrectos." };

  await createSession(user.id);
  redirect("/panel");
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/");
}
