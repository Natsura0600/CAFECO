"use client";

import type { ReactNode } from "react";

/** Boton de envio que pide confirmacion antes de una accion destructiva. */
export function ConfirmButton({
  children,
  message,
  className = "btn btn-danger btn-sm",
  ariaLabel,
}: {
  children: ReactNode;
  message: string;
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <button
      type="submit"
      className={className}
      aria-label={ariaLabel}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
