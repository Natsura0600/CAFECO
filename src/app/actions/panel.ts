"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { query, queryOne, transaction } from "@/lib/db";
import { destroySession, requireUser } from "@/lib/auth";
import { allow } from "@/lib/rate-limit";
import { isDate, monthStart, todayAR } from "@/lib/dates";
import { agencySchema, contactEntrySchema, parseDecimal, parsePriceToCents, propertySchema } from "@/lib/validation";
import { countActiveContracts, getAgencyByUser, getContract, maxContractsFor } from "@/lib/rentals";
import { PAYMENT_METHODS } from "@/lib/site";
import { text, uuid, type FormState } from "@/lib/form";

async function ownAgency() {
  const user = await requireUser();
  const agency = await getAgencyByUser(user.id);
  if (!agency) redirect("/panel");
  return { user, agency };
}

const refresh = () => revalidatePath("/panel", "layout");
const inUse = (e: unknown) => (e as { code?: string }).code === "23503";

// ---------- Contactos ----------

export async function addContactAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const { agency } = await ownAgency();
  const parsed = contactEntrySchema.safeParse({ kind: text(fd, "kind"), name: text(fd, "name"), email: text(fd, "email"), phone: text(fd, "phone") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const count = await queryOne<{ n: string }>("select count(*)::text as n from contacts where agency_id = $1", [agency.id]);
  if (Number(count?.n) >= 2000) return { error: "Llegaste al máximo de contactos." };
  const { kind, name, email, phone } = parsed.data;
  await query("insert into contacts (agency_id, kind, name, email, phone) values ($1, $2, $3, $4, $5)", [agency.id, kind, name, email, phone]);
  refresh();
  return { ok: true, message: "Contacto agregado" };
}

export async function deleteContactAction(fd: FormData): Promise<void> {
  const { agency } = await ownAgency();
  try {
    await query("delete from contacts where id = $1 and agency_id = $2", [uuid(fd, "id"), agency.id]);
  } catch (e) {
    if (inUse(e)) redirect("/panel/contactos?error=en-uso");
    throw e;
  }
  refresh();
}

export async function regenerateShareLinkAction(fd: FormData): Promise<void> {
  const { agency } = await ownAgency();
  await query("update contacts set share_token = encode(gen_random_bytes(18), 'hex') where id = $1 and agency_id = $2 and kind = 'propietario'", [uuid(fd, "id"), agency.id]);
  refresh();
}

// ---------- Propiedades ----------

export async function addPropertyAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const { agency } = await ownAgency();
  const parsed = propertySchema.safeParse({ address: text(fd, "address"), notes: text(fd, "notes") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const ownerId = text(fd, "ownerId");
  let owner: string | null = null;
  if (ownerId) {
    const ok = await queryOne("select 1 from contacts where id = $1 and agency_id = $2 and kind = 'propietario'", [uuid(fd, "ownerId"), agency.id]);
    if (!ok) return { error: "El propietario elegido no existe." };
    owner = uuid(fd, "ownerId");
  }
  await query("insert into properties (agency_id, address, owner_id, notes) values ($1, $2, $3, $4)", [agency.id, parsed.data.address, owner, parsed.data.notes]);
  refresh();
  return { ok: true, message: "Propiedad agregada" };
}

export async function deletePropertyAction(fd: FormData): Promise<void> {
  const { agency } = await ownAgency();
  try {
    await query("delete from properties where id = $1 and agency_id = $2", [uuid(fd, "id"), agency.id]);
  } catch (e) {
    if (inUse(e)) redirect("/panel/propiedades?error=en-uso");
    throw e;
  }
  refresh();
}

// ---------- Contratos ----------

export async function createContractAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const { agency } = await ownAgency();
  const start = text(fd, "startDate");
  const end = text(fd, "endDate");
  const lastAdjusted = text(fd, "lastAdjustedOn") || start;
  const dueDay = parseInt(text(fd, "dueDay"), 10);
  const type = text(fd, "adjustmentType");
  const every = parseInt(text(fd, "every"), 10);
  const rent = parsePriceToCents(text(fd, "rent"));

  if (!isDate(start) || !isDate(end)) return { error: "Las fechas de inicio y fin no son válidas." };
  if (end <= start) return { error: "La fecha de fin tiene que ser posterior a la de inicio." };
  if (!isDate(lastAdjusted) || lastAdjusted < start || lastAdjusted > end) return { error: "La fecha del último ajuste tiene que estar dentro del contrato." };
  if (!(dueDay >= 1 && dueDay <= 28)) return { error: "El día de vencimiento tiene que estar entre 1 y 28." };
  if (rent === null || rent <= 0) return { error: "El monto del alquiler no es válido. Ejemplo: 350000 o 350.000,50" };
  if (!["icl", "ipc", "fijo", "ninguno"].includes(type)) return { error: "Elegí el tipo de ajuste." };
  if (![1, 2, 3, 4, 6, 12].includes(every)) return { error: "Elegí cada cuánto se ajusta." };
  let fixed: number | null = null;
  if (type === "fijo") {
    fixed = parseDecimal(text(fd, "fixedPercent"));
    if (!Number.isFinite(fixed) || fixed <= 0 || fixed > 1000) return { error: "Ingresá el porcentaje fijo de ajuste (ej: 12,5)." };
  }

  const property = await queryOne("select 1 from properties where id = $1 and agency_id = $2", [uuid(fd, "propertyId"), agency.id]);
  if (!property) return { error: "Elegí una propiedad." };
  const tenant = await queryOne("select 1 from contacts where id = $1 and agency_id = $2 and kind = 'inquilino'", [uuid(fd, "tenantId"), agency.id]);
  if (!tenant) return { error: "Elegí un inquilino." };
  if (await queryOne("select 1 from contracts where property_id = $1 and status = 'vigente'", [uuid(fd, "propertyId")])) {
    return { error: "Esa propiedad ya tiene un contrato vigente. Finalizalo antes de cargar uno nuevo." };
  }
  const max = maxContractsFor(agency);
  if ((await countActiveContracts(agency.id)) >= max) {
    return { error: `Tu plan permite hasta ${max} ${max === 1 ? "contrato vigente" : "contratos vigentes"}. Pasate a un plan mayor para cargar más.` };
  }

  // Los cobros se generan desde el mes en que se carga el contrato (o su inicio, si es posterior).
  const firstPeriod = monthStart(start > todayAR() ? start : todayAR());
  const row = await queryOne<{ id: string }>(
    `insert into contracts (agency_id, property_id, tenant_id, start_date, end_date, due_day, current_rent_cents,
       adjustment_type, adjustment_every_months, fixed_percent, last_adjusted_on, first_charge_period, notes)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) returning id`,
    [agency.id, uuid(fd, "propertyId"), uuid(fd, "tenantId"), start, end, dueDay, rent, type, every, fixed, lastAdjusted, firstPeriod, text(fd, "notes").slice(0, 500)],
  );
  refresh();
  redirect(`/panel/contratos/${row!.id}`);
}

export async function finishContractAction(fd: FormData): Promise<void> {
  const { agency } = await ownAgency();
  await query("update contracts set status = 'finalizado' where id = $1 and agency_id = $2", [uuid(fd, "id"), agency.id]);
  refresh();
}

export async function deleteContractAction(fd: FormData): Promise<void> {
  const { agency } = await ownAgency();
  await query("delete from contracts where id = $1 and agency_id = $2", [uuid(fd, "id"), agency.id]);
  refresh();
  redirect("/panel/contratos");
}

// ---------- Cobros ----------

export async function registerPaymentAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const { agency } = await ownAgency();
  const cents = parsePriceToCents(text(fd, "amount"));
  const paidOn = text(fd, "paidOn");
  const method = text(fd, "method");
  if (cents === null || cents <= 0) return { error: "El monto no es válido." };
  if (!isDate(paidOn)) return { error: "La fecha de pago no es válida." };
  if (!(PAYMENT_METHODS as readonly string[]).includes(method)) return { error: "Elegí el medio de pago." };

  const charge = await queryOne<{ amount_cents: number; paid: number }>(
    `select ch.amount_cents, coalesce((select sum(p.amount_cents) from payments p where p.charge_id = ch.id), 0)::int as paid
     from charges ch where ch.id = $1 and ch.agency_id = $2`,
    [uuid(fd, "chargeId"), agency.id],
  );
  if (!charge) return { error: "El cobro no existe." };
  const remaining = charge.amount_cents - charge.paid;
  if (remaining <= 0) return { error: "Este cobro ya está pagado." };
  if (cents > remaining) return { error: `El monto supera lo que falta cobrar (${(remaining / 100).toLocaleString("es-AR")}).` };

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      await query(
        `insert into payments (agency_id, charge_id, amount_cents, paid_on, method, note, receipt_number)
         values ($1, $2, $3, $4, $5, $6, (select coalesce(max(receipt_number), 0) + 1 from payments where agency_id = $1))`,
        [agency.id, uuid(fd, "chargeId"), cents, paidOn, method, text(fd, "note").slice(0, 200)],
      );
      refresh();
      return { ok: true, message: "Pago registrado" };
    } catch (e) {
      if ((e as { code?: string }).code !== "23505") throw e; // numero de recibo repetido por concurrencia: reintenta
    }
  }
  return { error: "No pudimos registrar el pago. Probá de nuevo." };
}

export async function deletePaymentAction(fd: FormData): Promise<void> {
  const { agency } = await ownAgency();
  await query("delete from payments where id = $1 and agency_id = $2", [uuid(fd, "id"), agency.id]);
  refresh();
}

// ---------- Ajuste de alquiler ----------

export async function applyAdjustmentAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const { agency } = await ownAgency();
  const contract = await getContract(agency.id, uuid(fd, "contractId"));
  if (!contract || contract.status !== "vigente") return { error: "El contrato no existe o ya finalizó." };
  const effective = text(fd, "effectiveDate");
  const pct = parseDecimal(text(fd, "percent"));
  if (!isDate(effective) || effective < contract.last_adjusted_on || effective > contract.end_date) return { error: "La fecha del ajuste no es válida." };
  if (!Number.isFinite(pct) || pct <= -50 || pct > 1000) return { error: "El porcentaje no es válido. Ejemplo: 12,5" };

  const previous = contract.current_rent_cents;
  const next = Math.round(previous * (1 + pct / 100));
  if (next <= 0) return { error: "El nuevo monto no es válido." };
  const basis = text(fd, "basis").slice(0, 300);

  await transaction(async (db) => {
    await db.query("insert into rent_adjustments (contract_id, effective_from, previous_cents, new_cents, pct, basis) values ($1,$2,$3,$4,$5,$6)", [contract.id, effective, previous, next, pct, basis]);
    await db.query("update contracts set current_rent_cents = $1, last_adjusted_on = $2 where id = $3", [next, effective, contract.id]);
    // Los cobros del mes del ajuste en adelante, que todavia no tienen pagos, toman el monto nuevo.
    await db.query(
      `update charges set amount_cents = $1 where contract_id = $2 and period >= $3
         and not exists (select 1 from payments p where p.charge_id = charges.id)`,
      [next, contract.id, monthStart(effective)],
    );
  });
  refresh();
  return { ok: true, message: `Alquiler actualizado a ${(next / 100).toLocaleString("es-AR")}` };
}

// ---------- Ajustes de la cuenta ----------

export async function updateAgencyAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const { agency } = await ownAgency();
  const parsed = agencySchema.safeParse({ name: text(fd, "name"), receiptNote: text(fd, "receiptNote") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  await query("update agencies set name = $1, receipt_note = $2 where id = $3", [parsed.data.name, parsed.data.receiptNote, agency.id]);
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
  await query("delete from users where id = $1", [user.id]); // borra en cascada todos los datos de la cuenta
  await destroySession();
  redirect("/?cuenta=eliminada");
}

