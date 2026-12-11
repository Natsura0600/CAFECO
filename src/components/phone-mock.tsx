/** Maqueta decorativa del calendario de cobros (solo HTML y CSS, sin imagenes). */
export function CobrosMock() {
  const rows = [
    ["Mitre 345, 2º B", "Pérez, M.", "$ 350.000", "Pagado", "border-ok text-ok"],
    ["San Martín 1020", "Gómez, L.", "$ 480.000", "Pendiente", "border-ink-2 text-ink-2"],
    ["Lavalle 88", "Ríos, C.", "$ 295.000", "Atrasado", "border-danger text-danger"],
  ];
  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-sm rotate-2 rounded-[1.6rem] border-[3px] border-ink bg-paper p-4 shadow-[10px_10px_0_0_var(--ink)]">
      <div className="rounded-xl bg-ink p-4 text-cream">
        <p className="text-xs uppercase tracking-widest opacity-80">Cobros de</p>
        <p className="font-display text-2xl font-semibold">Diciembre 2026</p>
        <p className="mt-1 text-sm opacity-90">Cobrado $ 350.000 de $ 1.125.000</p>
      </div>
      <ul className="mt-3 divide-y divide-line text-sm">
        {rows.map(([addr, who, amount, status, cls]) => (
          <li key={addr} className="flex items-center justify-between gap-2 py-3">
            <span>
              <span className="block font-semibold">{addr}</span>
              <span className="text-xs text-ink-2">{who}</span>
            </span>
            <span className="text-right">
              <span className="block font-semibold tabular-nums">{amount}</span>
              <span className={`inline-block rounded-full border-2 px-2 text-[11px] font-bold ${cls}`}>{status}</span>
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-2 rounded-lg bg-cream-2 p-3 text-xs">
        <strong>Ajuste próximo:</strong> Lavalle 88 · ICL +18,4 % → $ 349.000
      </div>
    </div>
  );
}
