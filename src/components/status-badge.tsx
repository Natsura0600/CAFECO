import type { ChargeStatus } from "@/lib/rentals";

const STYLES: Record<ChargeStatus, string> = {
  pagado: "border-ok text-ok",
  parcial: "border-[#8a6d00] text-[#6b5300]",
  atrasado: "border-danger text-danger",
  pendiente: "border-ink-2 text-ink-2",
};
const LABELS: Record<ChargeStatus, string> = { pagado: "Pagado", parcial: "Pago parcial", atrasado: "Atrasado", pendiente: "Pendiente" };

export function StatusBadge({ status }: { status: ChargeStatus }) {
  return <span className={`inline-block whitespace-nowrap rounded-full border-2 px-2.5 py-0.5 text-xs font-bold ${STYLES[status]}`}>{LABELS[status]}</span>;
}
