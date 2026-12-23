import type { Metadata } from "next";
import Link from "next/link";
import QRCode from "qrcode";
import { PrintButton } from "@/components/print-button";
import { requireUser } from "@/lib/auth";
import { SITE } from "@/lib/site";
import { getVenueByUser, limitsFor } from "@/lib/venues";

export const metadata: Metadata = { title: "Mesas y QR" };

export default async function MesasPage({ searchParams }: { searchParams: Promise<{ n?: string }> }) {
  const user = await requireUser();
  const venue = await getVenueByUser(user.id);
  if (!venue) return null;
  const { n: rawN } = await searchParams;
  const n = Math.min(60, Math.max(1, Number.parseInt(rawN ?? "8", 10) || 8));
  const { orders } = limitsFor(venue);
  const ready = orders && venue.orders_enabled;

  const qrs = ready
    ? await Promise.all(
        Array.from({ length: n }, async (_, i) => {
          const mesa = String(i + 1);
          const svg = await QRCode.toString(`${SITE.url}/c/${venue.slug}?mesa=${mesa}`, {
            type: "svg",
            margin: 1,
            width: 200,
            color: { dark: "#141210", light: "#ffffff" },
          });
          return { mesa, svg };
        }),
      )
    : [];

  return (
    <div className="grid gap-8">
      <div className="no-print">
        <h1 className="text-3xl sm:text-4xl">Mesas y QR</h1>
        <p className="mt-2 max-w-2xl text-ink-2">
          Cada mesa tiene su propio QR. Cuando el cliente pide, el pedido aparece en tu panel, en Pedidos, con el número de mesa ya cargado.
        </p>
      </div>

      {!orders && (
        <div className="card no-print">
          <h2 className="text-xl">Disponible en los planes Pro y Equipo</h2>
          <p className="mt-2 text-ink-2">Con tu plan actual la carta es de solo lectura. Activá Pro para recibir pedidos desde la mesa.</p>
          <Link href="/panel" className="btn btn-primary btn-sm mt-4">Ver planes</Link>
        </div>
      )}

      {orders && !ready && (
        <div className="card no-print">
          <h2 className="text-xl">Los pedidos están apagados</h2>
          <p className="mt-2 text-ink-2">Activá la opción de recibir pedidos para generar los QR de tus mesas.</p>
          <Link href="/panel/ajustes" className="btn btn-primary btn-sm mt-4">Ir a Ajustes</Link>
        </div>
      )}

      {ready && (
        <>
          <form className="no-print flex flex-wrap items-end gap-3" method="get">
            <div>
              <label htmlFor="n" className="label">Cantidad de mesas</label>
              <input id="n" name="n" type="number" min={1} max={60} defaultValue={n} className="field !w-32" />
            </div>
            <button type="submit" className="btn btn-ghost btn-sm">Actualizar</button>
            <PrintButton />
          </form>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 print:grid-cols-3">
            {qrs.map((q) => (
              <li key={q.mesa} className="card flex flex-col items-center break-inside-avoid text-center">
                <p className="font-display text-xl font-semibold">Mesa {q.mesa}</p>
                <div
                  role="img"
                  aria-label={`Código QR de la mesa ${q.mesa}`}
                  className="mt-2 h-36 w-36 overflow-hidden rounded-lg border border-line bg-white [&_svg]:h-full [&_svg]:w-full"
                  dangerouslySetInnerHTML={{ __html: q.svg }}
                />
                <p className="mt-2 text-xs text-ink-2">Escaneá, elegí y pedí</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
