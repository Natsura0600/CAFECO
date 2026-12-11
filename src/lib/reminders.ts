import { fmtDate, monthLabel } from "@/lib/dates";
import { formatArs, whatsappLink } from "@/lib/site";
import type { ChargeRow } from "@/lib/rentals";

const digits = (s: string) => s.replace(/\D/g, "");

/** Enlaces para recordar un pago por WhatsApp y por mail. Si falta el dato, devuelve null. */
export function reminderLinks(c: Pick<ChargeRow, "tenant_name" | "tenant_phone" | "tenant_email" | "address" | "period" | "due_date" | "amount_cents" | "paid_cents">, agencyName: string) {
  const pending = formatArs(c.amount_cents - c.paid_cents);
  const body = `Hola ${c.tenant_name.split(" ")[0]}! Te escribimos de ${agencyName}. Te recordamos que está pendiente el alquiler de ${monthLabel(c.period)} de ${c.address} (vencimiento ${fmtDate(c.due_date)}) por ${pending}. ¡Gracias!`;
  const phone = digits(c.tenant_phone);
  return {
    whatsapp: phone.length >= 8 ? whatsappLink(body, phone) : null,
    mail: c.tenant_email ? `mailto:${c.tenant_email}?subject=${encodeURIComponent(`Alquiler ${monthLabel(c.period)} - ${c.address}`)}&body=${encodeURIComponent(body)}` : null,
  };
}
