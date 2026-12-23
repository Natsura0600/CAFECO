"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { query, queryOne } from "@/lib/db";
import { destroySession, requireUser } from "@/lib/auth";
import { allow } from "@/lib/rate-limit";
import { countItems, getVenueByUser, limitsFor } from "@/lib/venues";
import { categorySchema, itemSchema, parsePriceToCents, venueSchema } from "@/lib/validation";
import { text, uuid, type FormState } from "@/lib/form";

async function ownVenue() {
  const user = await requireUser();
  const venue = await getVenueByUser(user.id);
  if (!venue) redirect("/panel");
  return { user, venue };
}

const refresh = () => revalidatePath("/panel", "layout");

export async function addCategoryAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const { venue } = await ownVenue();
  const parsed = categorySchema.safeParse({ name: text(fd, "name") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const count = await queryOne<{ n: string }>("select count(*)::text as n from categories where venue_id = $1", [venue.id]);
  if (Number(count?.n) >= 30) return { error: "Llegaste al máximo de 30 categorías." };
  await query(
    "insert into categories (venue_id, name, position) values ($1, $2, (select coalesce(max(position), 0) + 1 from categories where venue_id = $1))",
    [venue.id, parsed.data.name],
  );
  refresh();
  return { ok: true };
}

export async function renameCategoryAction(fd: FormData): Promise<void> {
  const { venue } = await ownVenue();
  const parsed = categorySchema.safeParse({ name: text(fd, "name") });
  if (!parsed.success) return;
  await query("update categories set name = $1 where id = $2 and venue_id = $3", [parsed.data.name, uuid(fd, "id"), venue.id]);
  refresh();
}

export async function deleteCategoryAction(fd: FormData): Promise<void> {
  const { venue } = await ownVenue();
  await query("delete from categories where id = $1 and venue_id = $2", [uuid(fd, "id"), venue.id]);
  refresh();
}

export async function addItemAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const { venue } = await ownVenue();
  const parsed = itemSchema.safeParse({
    name: text(fd, "name"),
    description: text(fd, "description"),
    categoryId: text(fd, "categoryId"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const cents = parsePriceToCents(text(fd, "price"));
  if (cents === null) return { error: "El precio no es válido. Ejemplo: 4500 o 4.500,50" };

  const { maxItems } = limitsFor(venue);
  if (maxItems !== null && (await countItems(venue.id)) >= maxItems) {
    return { error: `Tu plan permite hasta ${maxItems} productos. Pasate a Pro para cargar sin límite.` };
  }
  const cat = await queryOne("select 1 from categories where id = $1 and venue_id = $2", [parsed.data.categoryId, venue.id]);
  if (!cat) return { error: "La categoría no existe." };

  await query(
    `insert into items (venue_id, category_id, name, description, price_cents, position)
     values ($1, $2, $3, $4, $5, (select coalesce(max(position), 0) + 1 from items where category_id = $2))`,
    [venue.id, parsed.data.categoryId, parsed.data.name, parsed.data.description, cents],
  );
  refresh();
  return { ok: true };
}

export async function updateItemAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const { venue } = await ownVenue();
  const parsed = itemSchema.omit({ categoryId: true }).safeParse({ name: text(fd, "name"), description: text(fd, "description") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const cents = parsePriceToCents(text(fd, "price"));
  if (cents === null) return { error: "El precio no es válido. Ejemplo: 4500 o 4.500,50" };
  await query("update items set name = $1, description = $2, price_cents = $3 where id = $4 and venue_id = $5", [
    parsed.data.name,
    parsed.data.description,
    cents,
    uuid(fd, "id"),
    venue.id,
  ]);
  refresh();
  return { ok: true, message: "Guardado" };
}

export async function toggleItemAction(fd: FormData): Promise<void> {
  const { venue } = await ownVenue();
  await query("update items set available = not available where id = $1 and venue_id = $2", [uuid(fd, "id"), venue.id]);
  refresh();
}

export async function deleteItemAction(fd: FormData): Promise<void> {
  const { venue } = await ownVenue();
  await query("delete from items where id = $1 and venue_id = $2", [uuid(fd, "id"), venue.id]);
  refresh();
}

export async function updateVenueAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const { venue } = await ownVenue();
  const parsed = venueSchema.safeParse({
    name: text(fd, "name"),
    description: text(fd, "description"),
    whatsapp: text(fd, "whatsapp"),
    accent: text(fd, "accent") || venue.accent,
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  // El color de acento solo se aplica en planes que lo incluyen.
  const accent = limitsFor(venue).customBrand ? parsed.data.accent : venue.accent;
  const ordersEnabled = fd.get("ordersEnabled") === "on";
  await query("update venues set name = $1, description = $2, whatsapp = $3, accent = $4, orders_enabled = $5 where id = $6", [
    parsed.data.name,
    parsed.data.description,
    parsed.data.whatsapp,
    accent,
    ordersEnabled,
    venue.id,
  ]);
  refresh();
  return { ok: true, message: "Cambios guardados" };
}

export async function changePasswordAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  if (!(await allow(`pwd:${user.id}`, 5, 900))) return { error: "Demasiados intentos. Probá en 15 minutos." };
  const current = text(fd, "current");
  const next = text(fd, "next");
  if (next.length < 10 || next.length > 128) return { error: "La nueva contraseña debe tener entre 10 y 128 caracteres." };
  const row = await queryOne<{ password_hash: string }>("select password_hash from users where id = $1", [user.id]);
  if (!row || !(await bcrypt.compare(current, row.password_hash))) return { error: "La contraseña actual no es correcta." };
  await query("update users set password_hash = $1 where id = $2", [await bcrypt.hash(next, 12), user.id]);
  return { ok: true, message: "Contraseña actualizada" };
}

export async function deleteAccountAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  if (!(await allow(`del:${user.id}`, 5, 900))) return { error: "Demasiados intentos. Probá en 15 minutos." };
  const row = await queryOne<{ password_hash: string }>("select password_hash from users where id = $1", [user.id]);
  if (!row || !(await bcrypt.compare(text(fd, "password"), row.password_hash))) return { error: "La contraseña no es correcta." };
  await query("delete from users where id = $1", [user.id]); // borra en cascada local, carta y sesiones
  await destroySession();
  redirect("/?cuenta=eliminada");
}
