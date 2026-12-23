import type { Metadata } from "next";
import Link from "next/link";
import { CartaView } from "@/components/carta-view";
import { DEMO_MENU, DEMO_VENUE } from "@/lib/demo";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Carta de ejemplo",
  description: "Probá una carta de ejemplo de CO Café: elegí productos, armá un pedido y mirá cómo le llegaría a la cafetería.",
  alternates: { canonical: "/demo" },
};

export default function DemoPage() {
  return (
    <>
      <div className="border-b border-line bg-cream-2">
        <div className="container-x flex flex-col items-start gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm">
            <strong>Carta de ejemplo.</strong> Probala como un cliente: agregá productos y armá un pedido. Los datos son de muestra.
          </p>
          <Link href="/registro" className="btn btn-primary btn-sm">Crear mi carta gratis</Link>
        </div>
      </div>
      <CartaView venue={DEMO_VENUE} menu={DEMO_MENU} url={`${SITE.url}/demo`} standalone={false} />
    </>
  );
}
