// Datos del negocio y planes. Es la unica fuente de verdad: cambiar aca se refleja en todo el sitio.

export const SITE = {
  brand: "CO Soluciones",
  product: "Gestión de Alquileres",
  tagline: "Contratos, cobros y ajustes de alquiler en un solo lugar.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  whatsappNumber: "5491152495689",
  whatsappDisplay: "+54 9 11 5249-5689",
  email: "octi.caricato@gmail.com",
  trialDays: 14,
} as const;

export function whatsappLink(message: string, phone: string = SITE.whatsappNumber): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export type PlanId = "prueba" | "gratis" | "basico" | "pro" | "estudio";

export interface PlanInfo {
  id: Exclude<PlanId, "prueba">;
  name: string;
  priceArs: number;
  /** Maximo de contratos vigentes. */
  maxContracts: number;
  blurb: string;
  features: string[];
  highlighted?: boolean;
}

// PRECIOS DE EJEMPLO - a revisar por el dueno del negocio antes de publicar.
export const PLANS: PlanInfo[] = [
  {
    id: "gratis",
    name: "Gratis",
    priceArs: 0,
    maxContracts: 1,
    blurb: "Para probar con un contrato propio.",
    features: ["1 contrato vigente", "Calendario de cobros", "Recibos imprimibles", "Ajuste por ICL, IPC o porcentaje"],
  },
  {
    id: "basico",
    name: "Básico",
    priceArs: 20000,
    maxContracts: 15,
    blurb: "Para quien administra pocas propiedades.",
    features: ["Hasta 15 contratos vigentes", "Todo lo del plan Gratis", "Vista de cobros para propietarios", "Avisos de vencimiento y ajuste"],
  },
  {
    id: "pro",
    name: "Pro",
    priceArs: 40000,
    maxContracts: 50,
    blurb: "El plan de la mayoría de las inmobiliarias chicas.",
    features: ["Hasta 50 contratos vigentes", "Todo lo del plan Básico", "Recordatorios de pago por WhatsApp y mail", "Soporte por WhatsApp"],
    highlighted: true,
  },
  {
    id: "estudio",
    name: "Estudio",
    priceArs: 60000,
    maxContracts: 150,
    blurb: "Para carteras grandes.",
    features: ["Hasta 150 contratos vigentes", "Todo lo del plan Pro", "Carga inicial de tus contratos por nuestro equipo", "Soporte prioritario"],
  },
];

export function formatArs(cents: number): string {
  const pesos = cents / 100;
  const whole = Number.isInteger(pesos);
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(pesos);
}

export function planLabel(plan: PlanId): string {
  return plan === "prueba" ? "Prueba gratis" : (PLANS.find((p) => p.id === plan)?.name ?? plan);
}

export const ADJUSTMENT_LABELS = {
  icl: "ICL (Índice de Contratos de Locación)",
  ipc: "IPC (inflación)",
  fijo: "Porcentaje fijo",
  ninguno: "Sin ajuste",
} as const;

export type AdjustmentType = keyof typeof ADJUSTMENT_LABELS;

export const EVERY_LABELS: Record<number, string> = {
  1: "Cada mes",
  2: "Cada 2 meses",
  3: "Cada 3 meses (trimestral)",
  4: "Cada 4 meses",
  6: "Cada 6 meses (semestral)",
  12: "Cada 12 meses (anual)",
};

export const PAYMENT_METHODS = ["Efectivo", "Transferencia", "Mercado Pago", "Cheque", "Otro"] as const;
