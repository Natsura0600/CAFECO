import "server-only";
import { query } from "@/lib/db";

export type OrderStatus = "nuevo" | "preparando" | "listo" | "entregado" | "cancelado";

export interface OrderRow {
  id: string;
  number: number;
  table_label: string;
  customer_name: string;
  notes: string;
  total_cents: number;
  status: OrderStatus;
  created_at: string;
  items: { name: string; qty: number; price_cents: number }[];
}

/** Pedidos de la cafeteria: los activos siempre, los cerrados solo de las ultimas 24 horas. */
export async function listOrders(venueId: string): Promise<OrderRow[]> {
  // Retencion: borramos pedidos de mas de 30 dias.
  await query("delete from orders where venue_id = $1 and created_at < now() - interval '30 days'", [venueId]);
  const rows = await query<Omit<OrderRow, "items"> & { items: OrderRow["items"] }>(
    `select o.id, o.number, o.table_label, o.customer_name, o.notes, o.total_cents, o.status,
            o.created_at::text as created_at,
            coalesce(json_agg(json_build_object('name', i.name, 'qty', i.qty, 'price_cents', i.price_cents) order by i.name)
                     filter (where i.id is not null), '[]') as items
     from orders o left join order_items i on i.order_id = o.id
     where o.venue_id = $1
       and (o.status in ('nuevo', 'preparando', 'listo') or o.created_at > now() - interval '24 hours')
     group by o.id
     order by o.created_at asc`,
    [venueId],
  );
  return rows;
}
