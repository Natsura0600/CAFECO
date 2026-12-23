import "server-only";
import { query, queryOne } from "@/lib/db";
import { PLANS, TRIAL, type PlanId } from "@/lib/site";

export interface Venue {
  id: string;
  user_id: string;
  slug: string;
  name: string;
  description: string;
  whatsapp: string;
  accent: string;
  orders_enabled: boolean;
  plan: PlanId;
  plan_status: "prueba" | "activo" | "vencido";
  trial_ends_at: Date;
}

export interface CategoryWithItems {
  id: string;
  name: string;
  items: { id: string; name: string; description: string; price_cents: number; available: boolean }[];
}

export const getVenueByUser = (userId: string) =>
  queryOne<Venue>("select * from venues where user_id = $1", [userId]);

export const getVenueBySlug = (slug: string) =>
  queryOne<Venue>("select * from venues where slug = $1", [slug]);

/** Una carta esta publica si el plan esta activo o la prueba sigue vigente. */
export function isPublished(v: Pick<Venue, "plan_status" | "trial_ends_at">): boolean {
  if (v.plan_status === "activo") return true;
  return v.plan_status === "prueba" && new Date(v.trial_ends_at).getTime() > Date.now();
}

export function limitsFor(v: Pick<Venue, "plan" | "plan_status">) {
  if (v.plan === "prueba") return TRIAL;
  const plan = PLANS.find((p) => p.id === v.plan);
  return { maxItems: plan?.maxItems ?? null, customBrand: plan?.customBrand ?? false, orders: plan?.orders ?? false };
}

export function trialDaysLeft(v: Pick<Venue, "trial_ends_at">): number {
  return Math.max(0, Math.ceil((new Date(v.trial_ends_at).getTime() - Date.now()) / 86_400_000));
}

export async function getMenu(venueId: string): Promise<CategoryWithItems[]> {
  const rows = await query<{
    cid: string;
    cname: string;
    iid: string | null;
    iname: string | null;
    idesc: string | null;
    price_cents: number | null;
    available: boolean | null;
  }>(
    `select c.id as cid, c.name as cname, i.id as iid, i.name as iname, i.description as idesc, i.price_cents, i.available
     from categories c left join items i on i.category_id = c.id
     where c.venue_id = $1
     order by c.position, c.name, i.position, i.name`,
    [venueId],
  );
  const map = new Map<string, CategoryWithItems>();
  for (const r of rows) {
    let cat = map.get(r.cid);
    if (!cat) map.set(r.cid, (cat = { id: r.cid, name: r.cname, items: [] }));
    if (r.iid) {
      cat.items.push({
        id: r.iid,
        name: r.iname ?? "",
        description: r.idesc ?? "",
        price_cents: r.price_cents ?? 0,
        available: r.available ?? true,
      });
    }
  }
  return [...map.values()];
}

export async function countItems(venueId: string): Promise<number> {
  const row = await queryOne<{ n: string }>("select count(*)::text as n from items where venue_id = $1", [venueId]);
  return Number(row?.n ?? 0);
}
