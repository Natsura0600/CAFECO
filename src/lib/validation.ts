import { z } from "zod";

const clean = (max: number) => z.string().trim().max(max);

export const signupSchema = z.object({
  name: clean(80).min(2, "Ingresá tu nombre."),
  email: z.string().trim().toLowerCase().email("El email no es válido.").max(160),
  password: z
    .string()
    .min(10, "La contraseña debe tener al menos 10 caracteres.")
    .max(128, "La contraseña es demasiado larga."),
  agencyName: clean(100).min(2, "Ingresá el nombre de tu inmobiliaria o de tu actividad."),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(160),
  password: z.string().min(1).max(128),
});

export const contactSchema = z.object({
  name: clean(80).min(2, "Ingresá tu nombre."),
  email: z.string().trim().toLowerCase().email("El email no es válido.").max(160),
  phone: clean(30).optional().default(""),
  message: clean(2000).min(10, "Contanos un poco más (mínimo 10 caracteres)."),
});

export const contactEntrySchema = z.object({
  kind: z.enum(["propietario", "inquilino"]),
  name: clean(100).min(2, "Ingresá el nombre."),
  email: z.union([z.literal(""), z.string().trim().toLowerCase().email("El email no es válido.").max(160)]).default(""),
  phone: z
    .string()
    .trim()
    .max(25)
    .regex(/^\+?[0-9 ()-]*$/, "El teléfono solo puede tener números.")
    .default(""),
});

export const propertySchema = z.object({
  address: clean(160).min(3, "Ingresá la dirección de la propiedad."),
  notes: clean(500).default(""),
});

export const agencySchema = z.object({
  name: clean(100).min(2, "Ingresá el nombre de tu inmobiliaria."),
  receiptNote: clean(300).default(""),
});

export const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "La fecha no es válida.");

/** Convierte "4500", "4.500" o "4500,50" a centavos. Devuelve null si no es valido. */
export function parsePriceToCents(raw: string): number | null {
  const normalized = raw.trim().replace(/\$/g, "").replace(/\s/g, "");
  if (!normalized) return null;
  // "4.500,50" -> 4500.50 ; "4500.50" -> 4500.50 ; "4.500" -> 4500
  let value = normalized;
  if (/,\d{1,2}$/.test(value)) value = value.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(value)) value = value.replace(/\./g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(value)) return null;
  const cents = Math.round(Number(value) * 100);
  return cents >= 0 && cents <= 100_000_000 ? cents : null;
}

/** "12,5" -> 12.5 ; "1.234,56" -> 1234.56 ; "12.5" -> 12.5. Devuelve NaN si no es un numero. */
export function parseDecimal(raw: string): number {
  const s = raw.trim().replace(/\s/g, "");
  if (!/^-?[\d.,]+$/.test(s)) return NaN;
  return Number(s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : s);
}

export function slugify(input: string): string {
  return (
    input
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "local"
  );
}

export function digitsOnly(phone: string): string {
  return phone.replace(/\D/g, "");
}
