/** Pantallas de la app dibujadas en HTML/CSS (decorativas, sin imagenes). */

export function PhoneFrame({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div aria-hidden="true" className={`relative mx-auto w-[17.5rem] rounded-[2.6rem] border-[7px] border-ink bg-ink shadow-[0_40px_70px_-30px_rgba(20,18,16,0.55)] ${className}`}>
      <div className="absolute left-1/2 top-2 z-10 h-4 w-20 -translate-x-1/2 rounded-full bg-ink" />
      <div className="relative h-[34rem] overflow-hidden rounded-[2.05rem] bg-paper">{children}</div>
    </div>
  );
}

function Pill({ tone, children }: { tone: "ok" | "wait" | "late"; children: React.ReactNode }) {
  const cls = tone === "ok" ? "bg-ok/12 text-ok" : tone === "late" ? "bg-danger/12 text-danger" : "bg-ink/8 text-ink-2";
  return <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${cls}`}>{children}</span>;
}

export function ScreenCobros() {
  const rows: [string, string, string, "ok" | "wait" | "late", string][] = [
    ["Mitre 345, 2º B", "Pérez, M.", "$ 350.000", "ok", "Pagado"],
    ["San Martín 1020", "Gómez, L.", "$ 480.000", "wait", "Vence el 10"],
    ["Lavalle 88", "Ríos, C.", "$ 295.000", "late", "Atrasado"],
    ["Belgrano 512", "Sosa, A.", "$ 410.000", "ok", "Pagado"],
  ];
  return (
    <div className="px-4 pb-4 pt-9">
      <p className="text-[10px] font-bold uppercase tracking-widest text-ink-2">Cobros de</p>
      <p className="font-display text-xl font-semibold leading-tight">Diciembre 2026</p>
      <div className="mt-3 rounded-2xl bg-ink p-3 text-cream">
        <p className="text-[11px] opacity-80">Cobrado</p>
        <p className="font-display text-lg font-semibold tabular-nums">$ 760.000 <span className="text-xs font-normal opacity-70">de $ 1.535.000</span></p>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-cream/20">
          <div className="fillbar h-full rounded-full bg-cream" style={{ ["--to" as string]: 0.49 }} />
        </div>
      </div>
      <ul className="mt-3 divide-y divide-line text-xs">
        {rows.map(([addr, who, amount, tone, label]) => (
          <li key={addr} className="flex items-center justify-between gap-2 py-2.5">
            <span className="min-w-0">
              <span className="block truncate font-semibold">{addr}</span>
              <span className="text-[11px] text-ink-2">{who}</span>
            </span>
            <span className="shrink-0 text-right">
              <span className="block font-semibold tabular-nums">{amount}</span>
              <Pill tone={tone}>{label}</Pill>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ScreenDatos() {
  const people: [string, string, string][] = [
    ["Marta Pérez", "Propietaria", "MP"],
    ["Luciano Gómez", "Inquilino", "LG"],
    ["Carolina Ríos", "Inquilina", "CR"],
  ];
  return (
    <div className="px-4 pb-4 pt-9">
      <p className="font-display text-xl font-semibold">Contactos</p>
      <div className="mt-3 rounded-xl border border-line bg-cream px-3 py-2 text-[11px] text-ink-2">Buscar por nombre o teléfono</div>
      <ul className="mt-3 space-y-2">
        {people.map(([name, role, ini]) => (
          <li key={name} className="flex items-center gap-3 rounded-2xl border border-line p-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-[11px] font-bold text-cream">{ini}</span>
            <span className="text-xs">
              <span className="block font-semibold">{name}</span>
              <span className="text-ink-2">{role}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[11px] font-bold uppercase tracking-widest text-ink-2">Propiedades</p>
      <ul className="mt-2 space-y-2 text-xs">
        <li className="rounded-2xl bg-cream-2 p-2.5 font-semibold">Mitre 345, 2º B <span className="font-normal text-ink-2">· Dpto 2 amb.</span></li>
        <li className="rounded-2xl bg-cream-2 p-2.5 font-semibold">Lavalle 88 <span className="font-normal text-ink-2">· Local</span></li>
      </ul>
    </div>
  );
}

export function ScreenContrato() {
  return (
    <div className="px-4 pb-4 pt-9">
      <p className="text-[10px] font-bold uppercase tracking-widest text-ink-2">Nuevo contrato</p>
      <p className="font-display text-xl font-semibold leading-tight">Lavalle 88</p>
      <dl className="mt-3 space-y-2 text-xs">
        {[
          ["Inquilino", "Carolina Ríos"],
          ["Alquiler inicial", "$ 295.000"],
          ["Vence cada mes el", "día 10"],
          ["Duración", "36 meses"],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between border-b border-line pb-2">
            <dt className="text-ink-2">{k}</dt>
            <dd className="font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-[10px] font-bold uppercase tracking-widest text-ink-2">Ajuste</p>
      <div className="mt-2 grid grid-cols-3 gap-1.5 text-center text-[11px] font-bold">
        <span className="rounded-xl bg-ink py-2 text-cream">ICL</span>
        <span className="rounded-xl border border-line py-2">IPC</span>
        <span className="rounded-xl border border-line py-2">% fijo</span>
      </div>
      <p className="mt-2 text-xs text-ink-2">Cada <strong className="text-ink">6 meses</strong></p>
      <div className="mt-3 rounded-2xl bg-cream-2 p-3 text-xs">
        <p className="font-semibold">Próximo ajuste: 10/01/2027</p>
        <p className="text-ink-2">ICL +18,4 % → <strong className="text-ink">$ 349.000</strong></p>
      </div>
    </div>
  );
}

export function ScreenRecibo() {
  return (
    <div className="px-4 pb-4 pt-9">
      <p className="text-[10px] font-bold uppercase tracking-widest text-ink-2">Pago registrado</p>
      <p className="font-display text-xl font-semibold">Recibo N.º 128</p>
      <div className="mt-3 rounded-2xl border border-dashed border-ink-2 bg-white/60 p-3 text-xs">
        <p className="font-semibold">Mitre 345, 2º B</p>
        <p className="text-ink-2">Pérez, Martín · Diciembre 2026</p>
        <div className="mt-3 flex items-end justify-between border-t border-line pt-3">
          <span className="text-ink-2">Total cobrado</span>
          <span className="font-display text-lg font-semibold tabular-nums">$ 350.000</span>
        </div>
        <p className="mt-1 text-right text-[11px] font-bold text-ok">Sin saldo</p>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 text-center text-[11px] font-bold">
        <span className="rounded-xl bg-ink py-2.5 text-cream">Imprimir</span>
        <span className="rounded-xl border border-line py-2.5">Guardar PDF</span>
      </div>
      <div className="mt-4 rounded-2xl bg-cream-2 p-3 text-xs">
        <p className="font-semibold">Lavalle 88 · Atrasado</p>
        <p className="mt-0.5 text-ink-2">Recordatorio listo para enviar por WhatsApp.</p>
        <span className="mt-2 inline-block rounded-full bg-ink px-3 py-1.5 text-[11px] font-bold text-cream">Avisar a Carolina</span>
      </div>
    </div>
  );
}
