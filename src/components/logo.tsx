import { SITE } from "@/lib/site";

export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label={`Logo de ${SITE.brand}`}>
      <rect width="48" height="48" rx="12" fill="#141210" />
      <circle cx="19" cy="24" r="8.5" fill="none" stroke="#F5EFE3" strokeWidth="4" />
      <circle cx="31" cy="24" r="8.5" fill="none" stroke="#F5EFE3" strokeWidth="4" strokeOpacity="0.55" />
    </svg>
  );
}

export function Logo({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={`inline-flex items-center ${compact ? "gap-0" : "gap-2.5"} transition-all duration-500 ${className}`}>
      <LogoMark />
      <span className={`inline-block whitespace-nowrap font-display text-lg font-semibold leading-none tracking-tight transition-all duration-500 ${compact ? "max-w-0 opacity-0" : "max-w-[10rem] opacity-100"} overflow-hidden`}>
        CO <span className="font-normal">Soluciones</span>
      </span>
    </span>
  );
}
