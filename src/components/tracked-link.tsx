"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { track } from "@/components/consent";

type Props = ComponentProps<typeof Link> & { event?: string; eventProps?: Record<string, string> };

/** Link que registra un evento de conversion al hacer clic (si hay consentimiento). */
export function TrackedLink({ event, eventProps, onClick, ...rest }: Props) {
  return (
    <Link
      {...rest}
      onClick={(e) => {
        if (event) track(event, eventProps);
        onClick?.(e);
      }}
    />
  );
}

export function TrackedAnchor({
  event,
  eventProps,
  onClick,
  ...rest
}: ComponentProps<"a"> & { event: string; eventProps?: Record<string, string> }) {
  return (
    <a
      {...rest}
      onClick={(e) => {
        track(event, eventProps);
        onClick?.(e);
      }}
    />
  );
}
