"use client";

import { useFormStatus } from "react-dom";
import type { ReactNode } from "react";

// Nombres completos: Tailwind solo genera las clases que encuentra escritas tal cual en el código.
const VARIANTS = { primary: "btn-primary", secondary: "btn-secondary", danger: "btn-danger" } as const;

export function SubmitButton({
  children,
  pendingText = "Guardando…",
  variant = "primary",
  className = "",
  pending: pendingProp,
}: {
  children: ReactNode;
  pendingText?: string;
  variant?: "primary" | "secondary" | "danger";
  className?: string;
  /** Para formularios enviados con useKeepFormSubmit, donde useFormStatus no se entera. */
  pending?: boolean;
}) {
  const status = useFormStatus();
  const pending = pendingProp ?? status.pending;
  return (
    <button type="submit" disabled={pending} className={`btn ${VARIANTS[variant]} ${className}`}>
      {pending ? (
        <>
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-r-transparent" aria-hidden />
          {pendingText}
        </>
      ) : (
        children
      )}
    </button>
  );
}
