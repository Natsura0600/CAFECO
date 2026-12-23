/** Maqueta decorativa de una carta en un celular (solo HTML y CSS, sin imagenes). */
export function PhoneMock() {
  const rows = [
    ["Espresso", "$2.800"],
    ["Flat white", "$4.200"],
    ["Medialunas (x2)", "$3.600"],
  ];
  return (
    <div aria-hidden="true" className="relative mx-auto w-64 rotate-2 rounded-[2.2rem] border-[3px] border-ink bg-paper p-3 shadow-[10px_10px_0_0_var(--ink)] sm:w-72">
      <div className="mx-auto mb-2 h-1.5 w-16 rounded-full bg-ink/80" />
      <div className="rounded-[1.5rem] bg-cream p-4">
        <div className="rounded-xl bg-ink p-4 text-cream">
          <p className="font-display text-2xl font-semibold">Café Aurora</p>
          <p className="mt-1 text-xs opacity-80">Cafetería de especialidad</p>
        </div>
        <div className="mt-3 flex gap-2 text-xs font-semibold">
          <span className="rounded-full border-2 border-ink px-3 py-1">Cafés</span>
          <span className="rounded-full border border-line px-3 py-1">Panadería</span>
        </div>
        <ul className="mt-3 divide-y divide-line text-sm">
          {rows.map(([n, p]) => (
            <li key={n} className="flex justify-between py-2.5">
              <span className="font-semibold">{n}</span>
              <span className="tabular-nums">{p}</span>
            </li>
          ))}
          <li className="flex justify-between py-2.5">
            <span className="font-semibold line-through opacity-60">Cold brew</span>
            <span className="text-xs font-bold uppercase text-danger">Agotado</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
