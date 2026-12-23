import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { listOrders } from "@/lib/orders";
import { getVenueByUser, limitsFor } from "@/lib/venues";
import { OrdersBoard } from "./board";

export const metadata: Metadata = { title: "Pedidos" };

export default async function PedidosPage() {
  const user = await requireUser();
  const venue = await getVenueByUser(user.id);
  if (!venue) return null;
  const { orders: allowed } = limitsFor(venue);

  if (!allowed) {
    return (
      <div className="grid gap-4">
        <h1 className="text-3xl sm:text-4xl">Pedidos</h1>
        <div className="card">
          <h2 className="text-xl">Disponible en los planes Pro y Equipo</h2>
          <p className="mt-2 max-w-xl text-ink-2">Los clientes piden desde la mesa y el pedido te aparece acá, en tiempo real. Activá Pro para usarlo.</p>
          <Link href="/panel" className="btn btn-primary btn-sm mt-4">Ver planes</Link>
        </div>
      </div>
    );
  }

  const orders = await listOrders(venue.id);
  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-3xl sm:text-4xl">Pedidos</h1>
        {!venue.orders_enabled && (
          <p className="draft-banner mt-3 max-w-2xl">
            Los pedidos están apagados: tus clientes no pueden pedir desde la carta. Activalos en <Link href="/panel/ajustes" className="font-semibold underline">Ajustes</Link>.
          </p>
        )}
      </div>
      <OrdersBoard orders={orders} />
    </div>
  );
}
