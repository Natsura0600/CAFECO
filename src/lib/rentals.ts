import "server-only";
import { query, queryOne } from "@/lib/db";
import { addMonths, daysBetween, monthLabel, monthStart, todayAR } from "@/lib/dates";
import { PLANS, type AdjustmentType, type PlanId } from "@/lib/site";

export interface Agency {
  id: string;
  user_id: string;
  name: string;
  receipt_note: string;
  plan: PlanId;
  plan_status: "prueba" | "activo" | "vencido";
  trial_ends_at: Date;
}

export const getAgencyByUser = (userId: string) => queryOne<Agency>("select * from agencies where user_id = $1", [userId]);

/** Plan que realmente aplica hoy: la prueba vigente equivale a Pro; si vence, se pasa a Gratis (sin perder datos). */
export function effectivePlan(a: Pick<Agency, "plan" | "plan_status" | "trial_ends_at">): Exclude<PlanId, "prueba"> {
  if (a.plan_status === "activo" && a.plan !== "prueba") return a.plan;
  if (a.plan_status === "prueba" && new Date(a.trial_ends_at).getTime() > Date.now()) return "pro";
  return "gratis";
}

export const maxContractsFor = (a: Pick<Agency, "plan" | "plan_status" | "trial_ends_at">): number =>
  PLANS.find((p) => p.id === effectivePlan(a))?.maxContracts ?? 1;

export function trialDaysLeft(a: Pick<Agency, "trial_ends_at">): number {
  return Math.max(0, Math.ceil((new Date(a.trial_ends_at).getTime() - Date.now()) / 86_400_000));
}

export async function countActiveContracts(agencyId: string): Promise<number> {
  const r = await queryOne<{ n: string }>("select count(*)::text as n from contracts where agency_id = $1 and status = 'vigente'", [agencyId]);
  return Number(r?.n ?? 0);
}

/**
 * Crea los cobros mensuales que falten (desde el mes en que se cargo el contrato hasta el mes siguiente).
 * Es idempotente: se puede llamar en cada visita.
 */
export async function ensureCharges(agencyId: string): Promise<void> {
  const nextMonth = addMonths(monthStart(todayAR()), 1);
  await query(
    `insert into charges (agency_id, contract_id, period, due_date, amount_cents)
     select c.agency_id, c.id, p::date, (p::date + (c.due_day - 1)), c.current_rent_cents
     from contracts c
     cross join lateral generate_series(c.first_charge_period, least($2::date, date_trunc('month', c.end_date)::date), interval '1 month') p
     where c.agency_id = $1 and c.status = 'vigente'
     on conflict (contract_id, period) do nothing`,
    [agencyId, nextMonth],
  );
}

export type ChargeStatus = "pagado" | "parcial" | "atrasado" | "pendiente";

export interface ChargeRow {
  id: string;
  contract_id: string;
  period: string;
  due_date: string;
  amount_cents: number;
  paid_cents: number;
  address: string;
  tenant_name: string;
  tenant_phone: string;
  tenant_email: string;
}

export function chargeStatus(c: Pick<ChargeRow, "amount_cents" | "paid_cents" | "due_date">, today = todayAR()): ChargeStatus {
  if (c.paid_cents >= c.amount_cents) return "pagado";
  if (c.due_date < today) return "atrasado";
  return c.paid_cents > 0 ? "parcial" : "pendiente";
}

const CHARGE_SELECT = `
  select ch.id, ch.contract_id, ch.period, ch.due_date, ch.amount_cents,
         coalesce((select sum(p.amount_cents) from payments p where p.charge_id = ch.id), 0)::int as paid_cents,
         pr.address, t.name as tenant_name, t.phone as tenant_phone, t.email as tenant_email
  from charges ch
  join contracts c on c.id = ch.contract_id
  join properties pr on pr.id = c.property_id
  join contacts t on t.id = c.tenant_id`;

export const chargesForMonth = (agencyId: string, period: string) =>
  query<ChargeRow>(`${CHARGE_SELECT} where ch.agency_id = $1 and ch.period = $2 and c.status = 'vigente' order by ch.due_date, pr.address`, [agencyId, period]);

/** Cobros vencidos con saldo, de contratos vigentes. */
export const overdueCharges = (agencyId: string) =>
  query<ChargeRow>(
    `${CHARGE_SELECT} where ch.agency_id = $1 and c.status = 'vigente' and ch.due_date < $2
       and ch.amount_cents > coalesce((select sum(p.amount_cents) from payments p where p.charge_id = ch.id), 0)
     order by ch.due_date limit 50`,
    [agencyId, todayAR()],
  );

export interface ContractRow {
  id: string;
  property_id: string;
  address: string;
  tenant_id: string;
  tenant_name: string;
  tenant_phone: string;
  tenant_email: string;
  start_date: string;
  end_date: string;
  due_day: number;
  current_rent_cents: number;
  adjustment_type: AdjustmentType;
  adjustment_every_months: number;
  fixed_percent: number | null;
  last_adjusted_on: string;
  status: "vigente" | "finalizado";
  notes: string;
  agency_id: string;
}

const CONTRACT_SELECT = `
  select c.id, c.agency_id, c.property_id, pr.address, c.tenant_id, t.name as tenant_name, t.phone as tenant_phone, t.email as tenant_email,
         c.start_date, c.end_date, c.due_day, c.current_rent_cents, c.adjustment_type, c.adjustment_every_months,
         c.fixed_percent, c.last_adjusted_on, c.status, c.notes
  from contracts c join properties pr on pr.id = c.property_id join contacts t on t.id = c.tenant_id`;

export const listContracts = (agencyId: string, status?: string) =>
  query<ContractRow>(`${CONTRACT_SELECT} where c.agency_id = $1 ${status ? "and c.status = $2" : ""} order by c.status, pr.address`, status ? [agencyId, status] : [agencyId]);

export const getContract = (agencyId: string, id: string) =>
  queryOne<ContractRow>(`${CONTRACT_SELECT} where c.agency_id = $1 and c.id = $2`, [agencyId, id]);

export function nextAdjustmentDate(c: Pick<ContractRow, "adjustment_type" | "last_adjusted_on" | "adjustment_every_months" | "end_date">): string | null {
  if (c.adjustment_type === "ninguno") return null;
  const next = addMonths(c.last_adjusted_on, c.adjustment_every_months);
  return next < c.end_date ? next : null;
}

export interface Suggestion {
  pct: number | null;
  detail: string;
  /** Si falta algun dato de indice, explica cual. */
  missing?: string;
}

/** Calcula el % sugerido de ajuste para una fecha efectiva. El dueno siempre puede editarlo antes de confirmar. */
export async function suggestAdjustment(c: Pick<ContractRow, "adjustment_type" | "last_adjusted_on" | "fixed_percent">, effective: string): Promise<Suggestion> {
  if (c.adjustment_type === "fijo") {
    return c.fixed_percent === null
      ? { pct: null, detail: "", missing: "El contrato no tiene un porcentaje fijo cargado." }
      : { pct: Number(c.fixed_percent), detail: `Porcentaje fijo del contrato: ${fmtPct(Number(c.fixed_percent))}.` };
  }
  if (c.adjustment_type === "ninguno") return { pct: null, detail: "", missing: "Este contrato no tiene ajuste automático. Ingresá el porcentaje a mano." };

  if (c.adjustment_type === "icl") {
    const lookup = (d: string) =>
      queryOne<{ value: number; on_date: string }>("select value, on_date from index_values where kind = 'icl' and on_date <= $1 order by on_date desc limit 1", [d]);
    const [from, to] = await Promise.all([lookup(c.last_adjusted_on), lookup(effective)]);
    if (!from || !to) return { pct: null, detail: "", missing: "Todavía no hay valores del ICL cargados para esas fechas. Ingresá el porcentaje a mano o pedinos que carguemos el índice." };
    if (daysBetween(to.on_date, effective) > 45)
      return { pct: null, detail: "", missing: `El último ICL cargado es del ${to.on_date} y la fecha de ajuste es ${effective}. Falta actualizar el índice.` };
    const pct = (Number(to.value) / Number(from.value) - 1) * 100;
    return { pct, detail: `ICL: ${Number(from.value)} (${from.on_date}) → ${Number(to.value)} (${to.on_date}).` };
  }

  // IPC: variaciones mensuales compuestas, de los meses desde el ultimo ajuste hasta el anterior al ajuste.
  const first = monthStart(c.last_adjusted_on);
  const last = addMonths(monthStart(effective), -1);
  const months: string[] = [];
  for (let m = first; m <= last; m = addMonths(m, 1)) months.push(m);
  if (months.length === 0) return { pct: null, detail: "", missing: "No hay meses para calcular el IPC entre esas fechas." };
  const rows = await query<{ on_date: string; value: number }>("select on_date, value from index_values where kind = 'ipc' and on_date = any($1::date[])", [months]);
  const byMonth = new Map(rows.map((r) => [r.on_date, Number(r.value)]));
  const absent = months.filter((m) => !byMonth.has(m));
  if (absent.length) return { pct: null, detail: "", missing: `Faltan valores de IPC de: ${absent.map(monthLabel).join(", ")}. Ingresá el porcentaje a mano o pedinos que carguemos el índice.` };
  const factor = months.reduce((acc, m) => acc * (1 + (byMonth.get(m) ?? 0) / 100), 1);
  return { pct: (factor - 1) * 100, detail: `IPC compuesto de ${months.length} ${months.length === 1 ? "mes" : "meses"} (${months.map(monthLabel).join(", ")}).` };
}

export const fmtPct = (n: number): string => `${new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2, minimumFractionDigits: 2 }).format(n)} %`;

export interface DashboardData {
  activeContracts: number;
  dueThisMonthCents: number;
  paidThisMonthCents: number;
  overdueCount: number;
  overdueCents: number;
  adjustments: { contract: ContractRow; date: string; days: number }[];
  expiring: { contract: ContractRow; days: number }[];
}

export async function dashboard(agencyId: string): Promise<DashboardData> {
  const today = todayAR();
  const period = monthStart(today);
  const [contracts, month, overdue] = await Promise.all([listContracts(agencyId, "vigente"), chargesForMonth(agencyId, period), overdueCharges(agencyId)]);
  const adjustments = contracts
    .map((c) => ({ contract: c, date: nextAdjustmentDate(c) }))
    .filter((x): x is { contract: ContractRow; date: string } => x.date !== null && daysBetween(today, x.date) <= 30)
    .map((x) => ({ ...x, days: daysBetween(today, x.date) }))
    .sort((a, b) => a.days - b.days);
  const expiring = contracts
    .map((c) => ({ contract: c, days: daysBetween(today, c.end_date) }))
    .filter((x) => x.days <= 90)
    .sort((a, b) => a.days - b.days);
  return {
    activeContracts: contracts.length,
    dueThisMonthCents: month.reduce((s, c) => s + c.amount_cents, 0),
    paidThisMonthCents: month.reduce((s, c) => s + Math.min(c.paid_cents, c.amount_cents), 0),
    overdueCount: overdue.length,
    overdueCents: overdue.reduce((s, c) => s + (c.amount_cents - c.paid_cents), 0),
    adjustments,
    expiring,
  };
}
