"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { query, queryOne } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { allow, clientIp } from "@/lib/rate-limit";
import { getVenueByUser, getVenueBySlug, isPublished, limitsFor } from "@/lib/venues";
import { text, uuid } from "@/lib/form";

const orderSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]{1,60}$/),
  mesa: z.string().trim().max(12).regex(/^[A-Za-z0-9 -]*$/, "La mesa no es válida."),
  name: z.string().trim().max(40),
  notes: z.string().trim().max(200),
  website: z.string().max(200).optional().default(""),
  items: z.array(z.object({ id: z.string().uuid(), qty: z.number().int().min(1).max(20) })).min(1, "Tu pedido está vacío.").max(30),
});

export type PlaceOrderResult = { ok: true; number: number } | { ok: false; error: string };

/** Pedido hecho por un cliente desde la carta publica. Los precios SIEMPRE se toman de la base, nunca del navegador. */
export async function placeOrderAction(input: unknown): Promise<PlaceOrderResult> {
  const parsed = orderSchema.safeParse(input);
  if (!parsed.success) {
    const msg = parsed.error.issues[0]?.message ?? "";
    return { ok: false, error: ["Tu pedido está vacío.", "La mesa no es válida."].includes(msg) ? msg : "El pedido no es válido." };
  }
  const { slug, mesa, name, notes, website, items } = parsed.data;
  // Honeypot: fingimos exito para no darle pistas a un bot.
  if (website) return { ok: true, number: 0 };

  const venue = await getVenueBySlug(slug);
  if (!venue || !isPublished(venue) || !limitsFor(venue).orders || !venue.orders_enabled) {
    return { ok: false, error: "Esta cafetería no está recibiendo pedidos por acá en este momento." };
  }

  const ip = await clientIp();
  if (!(await allow(`order-ip:${ip}:${venue.id}`, 8, 600)) || !(await allow(`order-venue:${venue.id}`, 300, 3600))) {
    return { ok: false, error: "Se enviaron muchos pedidos seguidos. Esperá unos minutos o avisale al mozo." };
  }

  // Unificamos renglones repetidos y validamos que cada producto sea de esta cafeteria y este disponible.
  const qty = new Map<string, number>();
  for (const it of items) qty.set(it.id, Math.min(20, (qty.get(it.id) ?? 0) + it.qty));
  const rows = await query<{ id: string; name: string; price_cents: number; available: boolean }>(
    "select id, name, price_cents, available from items where venue_id = $1 and id = any($2::uuid[])",
    [venue.id, [...qty.keys()]],
  );
  if (rows.length !== qty.size) return { ok: false, error: "Algún producto ya no está en la carta. Actualizá la página y armá el pedido de nuevo." };
  const unavailable = rows.find((r) => !r.available);
  if (unavailable) return { ok: false, error: `“${unavailable.name}” se agotó. Sacalo del pedido para continuar.` };
  const total = rows.reduce((a, r) => a + r.price_cents * (qty.get(r.id) ?? 0), 0);

  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const order = await queryOne<{ id: string; number: number }>(
        `insert into orders (venue_id, number, table_label, customer_name, notes, total_cents)
         values ($1, (select coalesce(max(number), 0) + 1 from orders where venue_id = $1), $2, $3, $4, $5)
         returning id, number`,
        [venue.id, mesa, name, notes, total],
      );
      if (!order) break;
      await query(
        `insert into order_items (order_id, name, price_cents, qty)
         select $1, i.name, i.price_cents, q.qty
         from items i join unnest($2::uuid[], $3::int[]) as q(id, qty) on q.id = i.id
         where i.venue_id = $4`,
        [order.id, [...qty.keys()], [...qty.values()], venue.id],
      );
      return { ok: true, number: order.number };
    } catch (e) {
      if ((e as { code?: string }).code !== "23505") throw e; // numero repetido por pedidos simultaneos: reintentamos
    }
  }
  return { ok: false, error: "No pudimos enviar el pedido. Probá de nuevo." };
}

const NEXT: Record<string, string[]> = {
  nuevo: ["preparando", "cancelado"],
  preparando: ["listo", "cancelado"],
  listo: ["entregado", "cancelado"],
};

export async function setOrderStatusAction(fd: FormData): Promise<void> {
  const user = await requireUser();
  const venue = await getVenueByUser(user.id);
  if (!venue) return;
  const status = text(fd, "status");
  const current = await queryOne<{ status: string }>("select status from orders where id = $1 and venue_id = $2", [uuid(fd, "id"), venue.id]);
  if (!current || !(NEXT[current.status] ?? []).includes(status)) return;
  await query("update orders set status = $1 where id = $2 and venue_id = $3", [status, uuid(fd, "id"), venue.id]);
  revalidatePath("/panel/pedidos");
}
