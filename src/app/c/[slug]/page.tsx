import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { CartaView } from "@/components/carta-view";
import { SITE } from "@/lib/site";
import { getMenu, getVenueBySlug, isPublished, limitsFor } from "@/lib/venues";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ mesa?: string }> };

const SLUG = /^[a-z0-9-]{1,60}$/;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const venue = SLUG.test(slug) ? await getVenueBySlug(slug) : null;
  if (!venue || !isPublished(venue)) return { title: "Carta no disponible", robots: { index: false } };
  return {
    title: `Carta de ${venue.name}`,
    description: venue.description || `Mirá la carta digital de ${venue.name}: productos y precios actualizados.`,
    alternates: { canonical: `/c/${slug}` },
    openGraph: { title: `Carta de ${venue.name}`, description: venue.description || undefined, url: `/c/${slug}`, type: "website" },
  };
}

export default async function CartaPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { mesa: rawMesa } = await searchParams;
  const mesa = typeof rawMesa === "string" && /^[A-Za-z0-9 -]{1,12}$/.test(rawMesa) ? rawMesa : "";
  if (!SLUG.test(slug)) notFound();
  const venue = await getVenueBySlug(slug);
  if (!venue) notFound();

  if (!isPublished(venue)) {
    return (
      <main id="contenido" className="container-x flex min-h-dvh flex-col items-center justify-center text-center">
        <p className="eyebrow">Carta en pausa</p>
        <h1 className="mt-3 text-3xl">Esta carta no está disponible por el momento</h1>
        <p className="mt-3 max-w-md text-ink-2">La cafetería pausó su carta digital. Consultale directamente en el lugar.</p>
        <Link href="/" className="btn btn-ghost mt-8">Conocé {SITE.product}</Link>
      </main>
    );
  }

  const menu = await getMenu(venue.id);
  const { customBrand, orders } = limitsFor(venue);
  return (
    <CartaView
      venue={{
        slug,
        name: venue.name,
        description: venue.description,
        whatsapp: venue.whatsapp,
        accent: customBrand ? venue.accent : "#141210",
        showBrand: venue.plan === "prueba" || venue.plan === "esencial",
        ordersOn: orders && venue.orders_enabled,
      }}
      menu={menu}
      mesa={mesa}
      url={`${SITE.url}/c/${slug}`}
    />
  );
}
