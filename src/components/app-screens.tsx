/** Pantallas de la app dibujadas en HTML/CSS (decorativas, sin imagenes). */

export function PhoneFrame({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div aria-hidden="true" className={`relative mx-auto w-[17.5rem] rounded-[2.6rem] border-[7px] border-ink bg-ink shadow-[0_40px_70px_-30px_rgba(20,18,16,0.55)] ${className}`}>
      <div className="absolute left-1/2 top-2 z-10 h-4 w-20 -translate-x-1/2 rounded-full bg-ink" />
      <div className="relative h-[34rem] overflow-hidden rounded-[2.05rem] bg-paper">{children}</div>
    </div>
  );
}

const MENU: [string, string, string][] = [
  ["Espresso", "Doble, grano de origen", "$ 2.800"],
  ["Flat white", "Con leche texturizada", "$ 4.200"],
  ["Cappuccino italiano", "Con cacao amargo", "$ 4.500"],
  ["Medialunas de manteca x2", "Horneadas cada mañana", "$ 3.600"],
];

export function ScreenCarta() {
  return (
    <div className="pb-4">
      <div className="bg-ink px-4 pb-4 pt-9 text-cream">
        <p className="text-[10px] font-bold uppercase tracking-widest opacity-70">Mesa 4</p>
        <p className="font-display text-xl font-semibold">Café Aurora</p>
      </div>
      <div className="flex gap-1.5 overflow-hidden px-4 py-2.5 text-[11px] font-bold">
        <span className="rounded-full border-2 border-ink bg-ink px-3 py-1 text-cream">Cafés</span>
        <span className="rounded-full border-2 border-ink px-3 py-1">Panadería</span>
        <span className="rounded-full border-2 border-ink px-3 py-1">Dulces</span>
      </div>
      <ul className="divide-y divide-line px-4 text-xs">
        {MENU.map(([name, desc, price], i) => (
          <li key={name} className="flex items-center justify-between gap-2 py-2.5">
            <span className="min-w-0">
              <span className="block truncate font-semibold">{name}</span>
              <span className="text-[11px] text-ink-2">{desc}</span>
            </span>
            <span className="shrink-0 text-right">
              <span className="block font-semibold tabular-nums">{price}</span>
              {i === 1 ? (
                <span className="mt-1 inline-flex items-center rounded-full bg-ink px-2 py-0.5 text-[11px] font-bold text-cream">− 2 +</span>
              ) : (
                <span className="mt-1 inline-block rounded-full border-2 border-ink px-2 py-0.5 text-[10px] font-bold">Agregar</span>
              )}
            </span>
          </li>
        ))}
      </ul>
      <div className="mx-4 mt-3 flex items-center justify-between rounded-full bg-ink px-4 py-3 text-xs font-semibold text-cream">
        <span>Ver mi pedido (3)</span>
        <span className="tabular-nums">$ 12.000</span>
      </div>
    </div>
  );
}

export function ScreenPanel() {
  return (
    <div className="px-4 pb-4 pt-9">
      <p className="text-[10px] font-bold uppercase tracking-widest text-ink-2">Mi carta</p>
      <p className="font-display text-xl font-semibold">Cafés</p>
      <ul className="mt-3 space-y-2 text-xs">
        <li className="rounded-2xl border border-line p-2.5">
          <div className="flex items-center justify-between">
            <span className="font-semibold">Flat white</span>
            <span className="rounded-lg bg-cream-2 px-2 py-1 font-semibold tabular-nums">$ 4.200</span>
          </div>
          <p className="mt-1 text-[11px] font-bold text-ok">✓ Precio actualizado</p>
        </li>
        <li className="rounded-2xl border border-line p-2.5">
          <div className="flex items-center justify-between">
            <span className="font-semibold">Cold brew</span>
            <span className="rounded-full bg-danger/12 px-2 py-0.5 text-[10px] font-bold text-danger">Agotado</span>
          </div>
          <p className="mt-1 text-[11px] text-ink-2">Un toque y vuelve a estar disponible.</p>
        </li>
        <li className="rounded-2xl border border-line p-2.5">
          <div className="flex items-center justify-between">
            <span className="font-semibold">Espresso</span>
            <span className="tabular-nums text-ink-2">$ 2.800</span>
          </div>
        </li>
      </ul>
      <div className="mt-3 rounded-2xl border border-dashed border-ink-2 p-3 text-center text-[11px] font-bold">+ Agregar producto</div>
      <div className="mt-3 rounded-2xl bg-cream-2 p-3 text-xs">
        <p className="font-semibold">Tu carta está publicada</p>
        <p className="text-ink-2">cafe.cosoluciones.app/c/cafe-aurora</p>
      </div>
    </div>
  );
}

function FakeQr() {
  const cells = Array.from({ length: 49 }, (_, i) => ((i * 7 + (i >> 2) * 3) % 5 < 2 ? 1 : 0));
  return (
    <div className="grid h-16 w-16 grid-cols-7 gap-px rounded-md bg-white p-1">
      {cells.map((on, i) => (
        <span key={i} className={on ? "bg-ink" : "bg-transparent"} />
      ))}
    </div>
  );
}

export function ScreenMesas() {
  return (
    <div className="px-4 pb-4 pt-9">
      <p className="text-[10px] font-bold uppercase tracking-widest text-ink-2">Mesas y pedidos</p>
      <p className="font-display text-xl font-semibold">8 mesas</p>
      <ul className="mt-3 grid grid-cols-2 gap-2">
        {[1, 2, 3, 4].map((m) => (
          <li key={m} className="flex flex-col items-center rounded-2xl border border-line p-2 text-xs">
            <span className="font-display font-semibold">Mesa {m}</span>
            <FakeQr />
          </li>
        ))}
      </ul>
      <div className="mt-3 rounded-full bg-ink py-2.5 text-center text-[11px] font-bold text-cream">Imprimir los QR</div>
    </div>
  );
}

export function ScreenPedidos() {
  return (
    <div className="px-3 pb-4 pt-9">
      <p className="px-1 text-[10px] font-bold uppercase tracking-widest text-ink-2">Pedidos</p>
      <p className="px-1 font-display text-xl font-semibold">2 nuevos</p>
      <div className="mt-3 space-y-2.5 text-xs">
        <div className="rounded-2xl border-2 border-ink bg-paper p-3">
          <div className="flex items-center justify-between">
            <span className="font-display text-base font-semibold">N.º 12 · Mesa 4</span>
            <span className="text-[10px] text-ink-2">16:42 hs</span>
          </div>
          <p className="text-ink-2">Lucía</p>
          <p className="mt-2"><strong>2 ×</strong> Flat white</p>
          <p><strong>1 ×</strong> Medialunas x2</p>
          <p className="mt-1 rounded-lg bg-cream-2 p-1.5">“Sin azúcar”</p>
          <div className="mt-2 flex items-center justify-between">
            <span className="font-semibold tabular-nums">$ 12.000</span>
            <span className="rounded-full bg-ink px-3 py-1 text-[11px] font-bold text-cream">Preparar</span>
          </div>
        </div>
        <div className="rounded-2xl border border-line bg-paper p-3">
          <div className="flex items-center justify-between">
            <span className="font-display text-base font-semibold">N.º 11 · Mesa 2</span>
            <span className="text-[10px] text-ink-2">16:38 hs</span>
          </div>
          <p className="mt-2"><strong>1 ×</strong> Cappuccino italiano</p>
          <div className="mt-2 flex items-center justify-between">
            <span className="font-semibold tabular-nums">$ 4.500</span>
            <span className="rounded-full border-2 border-ink px-3 py-1 text-[11px] font-bold">Marcar listo</span>
          </div>
        </div>
      </div>
    </div>
  );
}
