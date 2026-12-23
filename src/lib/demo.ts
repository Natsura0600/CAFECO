import type { CategoryWithItems } from "@/lib/venues";

export const DEMO_VENUE = {
  slug: "demo",
  name: "Café Aurora",
  description: "Cafetería de especialidad y panadería artesanal. Abrimos todos los días de 8 a 20 hs.",
  whatsapp: "",
  accent: "#141210",
  showBrand: true,
  ordersOn: true,
  demo: true,
};

const c = (n: number) => n * 100;

export const DEMO_MENU: CategoryWithItems[] = [
  {
    id: "d1",
    name: "Cafés",
    items: [
      { id: "1", name: "Espresso", description: "Doble, de grano de origen único.", price_cents: c(2800), available: true },
      { id: "2", name: "Flat white", description: "Espresso doble con leche texturizada.", price_cents: c(4200), available: true },
      { id: "3", name: "Cappuccino italiano", description: "Con cacao amargo.", price_cents: c(4500), available: true },
      { id: "4", name: "Cold brew", description: "Infusionado 18 horas, con hielo.", price_cents: c(4800), available: false },
    ],
  },
  {
    id: "d2",
    name: "Panadería",
    items: [
      { id: "5", name: "Medialunas de manteca (x2)", description: "Horneadas cada mañana.", price_cents: c(3600), available: true },
      { id: "6", name: "Tostado de jamón y queso", description: "Pan de masa madre.", price_cents: c(7900), available: true },
      { id: "7", name: "Budín de limón", description: "Porción generosa con glaseado.", price_cents: c(4400), available: true },
    ],
  },
  {
    id: "d3",
    name: "Para compartir",
    items: [
      { id: "8", name: "Tabla de quesos y fiambres", description: "Para dos personas, con pan y frutos secos.", price_cents: c(18500), available: true },
      { id: "9", name: "Tostadas con palta y huevo", description: "Palta, huevo poché y semillas.", price_cents: c(9200), available: true },
    ],
  },
];
