"use server";

import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { query } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { isDate } from "@/lib/dates";
import { text, uuid, type FormState } from "@/lib/form";
import { parseDecimal } from "@/lib/validation";

const PLANS = ["prueba", "gratis", "basico", "pro", "estudio"];
const STATUSES = ["prueba", "activo", "vencido"];

export async function setPlanAction(fd: FormData): Promise<void> {
  await requireAdmin();
  const plan = text(fd, "plan");
  const status = text(fd, "status");
  const extend = Math.min(Math.max(parseInt(text(fd, "extendDays") || "0", 10) || 0, 0), 365);
  if (!PLANS.includes(plan) || !STATUSES.includes(status)) return;
  await query(
    `update agencies set plan = $1, plan_status = $2,
       trial_ends_at = case when $3::int > 0 then greatest(trial_ends_at, now()) + make_interval(days => $3::int) else trial_ends_at end
     where id = $4`,
    [plan, status, extend, uuid(fd, "agencyId")],
  );
  revalidatePath("/admin", "layout");
}

export async function resetPasswordAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const userId = uuid(fd, "userId");
  const temp = randomBytes(9).toString("base64url");
  const rows = await query<{ id: string }>("update users set password_hash = $1 where id = $2 returning id", [await bcrypt.hash(temp, 12), userId]);
  if (!rows.length) return { error: "No existe el usuario." };
  if (userId !== admin.id) await query("delete from sessions where user_id = $1", [userId]);
  return { ok: true, message: `Contraseña temporal: ${temp} (se muestra una sola vez)` };
}

export async function markHandledAction(fd: FormData): Promise<void> {
  await requireAdmin();
  await query("update contact_messages set handled = not handled where id = $1", [uuid(fd, "id")]);
  revalidatePath("/admin", "layout");
}

/** Carga o corrige un valor de indice (ICL diario, o variacion mensual de IPC). */
export async function saveIndexAction(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const kind = text(fd, "kind");
  let date = text(fd, "date");
  const raw = text(fd, "value").trim();
  const value = parseDecimal(raw);
  if (!["icl", "ipc"].includes(kind)) return { error: "Elegí el índice." };
  if (kind === "ipc" && /^\d{4}-\d{2}$/.test(date)) date = `${date}-01`;
  if (!isDate(date)) return { error: "La fecha no es válida." };
  if (kind === "ipc") date = `${date.slice(0, 7)}-01`;
  if (!raw || !Number.isFinite(value) || value <= 0 && kind === "icl" || Math.abs(value) > 1_000_000) return { error: "El valor no es válido." };
  await query(
    "insert into index_values (kind, on_date, value) values ($1, $2, $3) on conflict (kind, on_date) do update set value = excluded.value",
    [kind, date, value],
  );
  revalidatePath("/admin/indices");
  return { ok: true, message: "Valor guardado" };
}

export async function deleteIndexAction(fd: FormData): Promise<void> {
  await requireAdmin();
  const kind = text(fd, "kind");
  const date = text(fd, "date");
  if (!["icl", "ipc"].includes(kind) || !isDate(date)) return;
  await query("delete from index_values where kind = $1 and on_date = $2", [kind, date]);
  revalidatePath("/admin/indices");
}
