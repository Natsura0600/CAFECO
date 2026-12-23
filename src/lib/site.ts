// Datos del negocio y planes. Es la unica fuente de verdad: cambiar aca se refleja en todo el sitio.

export const SITE = {
  brand: "CO Soluciones",
  product: "CO Café",
  tagline: "La carta de tu cafetería, siempre al día, y los pedidos de la mesa directo a tu panel.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://cafe.cosoluciones.app",
  whatsappNumber: "5491152495689",
  whatsappDisplay: "+54 9 11 5249-5689",
  email: "octi.caricato@gmail.com",
  trialDays: 14,
} as const;

export function whatsappLink(message: string, phone: string = SITE.whatsappNumber): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export type PlanId = "prueba" | "esencial" | "pro" | "equipo";

export interface PlanInfo {
  id: Exclude<PlanId, "prueba">;
  name: string;
  priceArs: number;
  blurb: string;
  features: string[];
  /** Máximo de productos. null = ilimitado. */
  maxItems: number | null;
  /** Permite elegir color de acento y quitar la marca de CO Café. */
  customBrand: boolean;
  /** Pedidos desde la mesa en el panel y QR por mesa. */
  orders: boolean;
  highlighted?: boolean;
}

// PRECIOS DE EJEMPLO - a revisar por el dueno del negocio antes de publicar.
export const PLANS: PlanInfo[] = [
  {
    id: "esencial",
    name: "Esencial",
    priceArs: 15000,
    blurb: "Para arrancar con tu carta con QR.",
    features: ["1 carta con link y QR propios", "Hasta 30 productos", "Categorías y productos agotados", "Actualizaciones ilimitadas"],
    maxItems: 30,
    customBrand: false,
    orders: false,
  },
  {
    id: "pro",
    name: "Pro",
    priceArs: 28000,
    blurb: "El plan de la mayoría de las cafeterías.",
    features: ["Todo lo del plan Esencial", "Productos ilimitados", "Pedidos desde la mesa en tu panel", "QR para cada mesa", "Color de tu marca y sin logo de CO Café"],
    maxItems: null,
    customBrand: true,
    orders: true,
    highlighted: true,
  },
  {
    id: "equipo",
    name: "Equipo",
    priceArs: 45000,
    blurb: "Nos ocupamos nosotros.",
    features: ["Todo lo del plan Pro", "Cargamos tu carta por vos (hasta 100 productos)", "Diseño a medida con tu identidad", "Soporte prioritario por WhatsApp"],
    maxItems: null,
    customBrand: true,
    orders: true,
  },
];

export const TRIAL = { maxItems: null as number | null, customBrand: true, orders: true };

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
