"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Analytics } from "@vercel/analytics/next";
import { track as vaTrack } from "@vercel/analytics";

type Consent = "all" | "necessary" | null;
const KEY = "co-consent";
const EVENT = "co-consent-change";

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}
const read = (): Consent => {
  const v = localStorage.getItem(KEY);
  return v === "all" || v === "necessary" ? v : null;
};

export function useConsent(): Consent | undefined {
  // undefined = todavia no sabemos (render del servidor): no mostramos banner ni cargamos analitica.
  return useSyncExternalStore(subscribe, read, () => undefined);
}

function setConsent(value: "all" | "necessary" | "reset") {
  if (value === "reset") localStorage.removeItem(KEY);
  else localStorage.setItem(KEY, value);
  window.dispatchEvent(new Event(EVENT));
}

/** Registra un evento de conversion solo si la persona acepto la analitica. */
export function track(name: string, props?: Record<string, string | number | boolean>) {
  if (typeof window !== "undefined" && read() === "all") vaTrack(name, props);
}

/** Carga la analitica solo con consentimiento. El admin nunca se mide (trafico propio). */
export function AnalyticsGate() {
  const consent = useConsent();
  if (consent !== "all") return null;
  return (
    <Analytics
      beforeSend={(event) => {
        const path = new URL(event.url).pathname;
        if (path.startsWith("/admin")) return null;
        // Vistas del panel no se miden; los eventos de conversion (ej. activar plan) si.
        if (path.startsWith("/panel") && event.type === "pageview") return null;
        return event;
      }}
    />
  );
}

export function CookieBanner() {
  const consent = useConsent();
  if (consent !== null) return null;
  return (
    <div
      role="dialog"
      aria-label="Aviso de cookies"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-2xl border-2 border-ink bg-paper p-5 shadow-xl sm:left-6 sm:right-auto"
    >
      <p className="text-sm">
        Usamos una cookie necesaria para que puedas iniciar sesión. Con tu permiso también medimos visitas de forma anónima para mejorar el
        sitio. Más info en la{" "}
        <Link href="/legal/cookies" className="font-semibold underline underline-offset-2">
          política de cookies
        </Link>
        .
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setConsent("all")}>
          Aceptar todo
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConsent("necessary")}>
          Solo las necesarias
        </button>
      </div>
    </div>
  );
}

export function CookieSettingsButton({ className = "" }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => setConsent("reset")}>
      Configurar cookies
    </button>
  );
}
