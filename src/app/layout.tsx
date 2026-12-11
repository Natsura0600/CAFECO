import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { connection } from "next/server";
import { SITE } from "@/lib/site";
import { AnalyticsGate, CookieBanner } from "@/components/consent";
import "./globals.css";

const fraunces = localFont({
  src: "../../node_modules/@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2",
  variable: "--font-fraunces",
  weight: "100 900",
  display: "swap",
});

const dmSans = localFont({
  src: "../../node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2",
  variable: "--font-dm-sans",
  weight: "100 1000",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.product} para inmobiliarias | ${SITE.brand}`,
    template: `%s | ${SITE.brand}`,
  },
  description:
    "Administrá tus alquileres: contratos, cobros, recibos y ajustes por ICL, IPC o porcentaje fijo. Gratis para 1 contrato, probalo 14 días con todo.",
  applicationName: `${SITE.product} by ${SITE.brand}`,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE.brand,
    locale: "es_AR",
    title: `${SITE.product} para inmobiliarias`,
    description: "Contratos, cobros y ajustes de alquiler en un solo lugar. Probalo gratis 14 días.",
    url: "/",
  },
  twitter: { card: "summary_large_image", title: `${SITE.product} by ${SITE.brand}` },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#f5efe3",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Renderizado dinamico en todo el sitio: la CSP usa un nonce distinto por request (ver src/proxy.ts),
  // incluida la pagina 404.
  await connection();
  return (
    <html lang="es" className={`${fraunces.variable} ${dmSans.variable}`}>
      <body className="min-h-dvh">
        <noscript>
          <style>{".reveal,.rise{opacity:1!important;transform:none!important}"}</style>
        </noscript>
        <a href="#contenido" className="sr-only-skip">
          Saltar al contenido
        </a>
        {children}
        <CookieBanner />
        <AnalyticsGate />
      </body>
    </html>
  );
}
