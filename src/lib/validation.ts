import { z } from "zod";

const clean = (max: number) => z.string().trim().max(max);

export const signupSchema = z.object({
  name: clean(80).min(2, "Ingresá tu nombre."),
  email: z.string().trim().toLowerCase().email("El email no es válido.").max(160),
  password: z
    .string()
    .min(10, "La contraseña debe tener al menos 10 caracteres.")
    .max(128, "La contraseña es demasiado larga."),
  venueName: clean(80).min(2, "Ingresá el nombre de tu cafetería."),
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

export const categorySchema = z.object({ name: clean(60).min(1, "Ingresá un nombre.") });

export const itemSchema = z.object({
  name: clean(80).min(1, "Ingresá el nombre del producto."),
  description: clean(300).optional().default(""),
  categoryId: z.string().uuid("Elegí una categoría."),
});

export const venueSchema = z.object({
  name: clean(80).min(2, "Ingresá el nombre de la cafetería."),
  description: clean(300).optional().default(""),
  whatsapp: z
    .string()
    .trim()
    .max(20)
    .regex(/^\+?[0-9 ()-]{0,20}$/, "El WhatsApp solo puede tener números.")
    .optional()
    .default(""),
  accent: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "El color debe ser un hexadecimal, por ejemplo #141210."),
});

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
