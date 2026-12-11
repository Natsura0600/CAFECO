"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function PanelNav({ links }: { links: { href: string; label: string }[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Panel" className="flex gap-1 overflow-x-auto">
      {links.map((l) => {
        const active = l.href === "/panel" || l.href === "/admin" ? pathname === l.href : pathname.startsWith(l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-10 shrink-0 items-center rounded-full px-4 text-sm font-semibold ${
              active ? "bg-ink text-cream" : "hover:bg-cream-2"
            }`}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
