"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/logo";
import { MobileNav } from "@/components/mobile-nav";
import { TrackedLink } from "@/components/tracked-link";

type NavLink = { href: string; label: string };

/** Barra flotante con la marca de CO Soluciones: se achica al scrollear y muestra el avance de la pagina. */
export function HeaderBar({ links, loggedIn }: { links: NavLink[]; loggedIn: boolean }) {
  const [compact, setCompact] = useState(false);
  const progress = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      setCompact((c) => (c ? y > 12 : y > 48));
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progress.current) progress.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const mobileLinks = loggedIn
    ? links
    : [...links, { href: "/ingresar", label: "Ingresar" }, { href: "/registro", label: "Crear mi cuenta gratis" }];

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:pt-4">
      <div
        className={`pointer-events-auto relative mx-auto flex items-center justify-between gap-3 overflow-visible rounded-full border border-line bg-paper/92 backdrop-blur-xl transition-all duration-500 ease-out ${
          compact ? "max-w-xl px-2.5 py-1.5 shadow-[0_8px_30px_-12px_rgba(20,18,16,0.35)]" : "max-w-5xl px-4 py-2.5 shadow-[0_2px_0_0_rgba(20,18,16,0.04)]"
        }`}
      >
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-6 bottom-0 h-[2px] overflow-hidden rounded-full">
          <span ref={progress} className="block h-full origin-left bg-ink" style={{ transform: "scaleX(0)" }} />
        </span>
        <Link href="/" aria-label="CO Soluciones - Inicio" className="shrink-0">
          <Logo compact={compact} />
        </Link>
        <nav aria-label="Principal" className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-full px-3.5 py-1.5 text-[0.95rem] font-medium transition-colors hover:bg-cream-2">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1.5">
          {loggedIn ? (
            <Link href="/panel" className="btn btn-primary btn-sm">Mi panel</Link>
          ) : (
            <>
              <Link href="/ingresar" className="hidden rounded-full px-3.5 py-1.5 text-[0.95rem] font-medium transition-colors hover:bg-cream-2 sm:inline">
                Ingresar
              </Link>
              <TrackedLink
                href="/registro"
                event="cta_registro"
                eventProps={{ lugar: "header" }}
                className="btn btn-primary btn-sm hidden whitespace-nowrap sm:inline-flex"
              >
                {compact ? "Empezar gratis" : "Crear mi cuenta gratis"}
              </TrackedLink>
            </>
          )}
          <MobileNav links={mobileLinks} />
        </div>
      </div>
    </header>
  );
}
