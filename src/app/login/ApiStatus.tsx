"use client";

import { useEffect, useState } from "react";

type Status = "checking" | "slow" | "ok" | "down";

/** Muestra si la API está lista; si tarda, explica que el servidor gratuito se está despertando. */
export function ApiStatus() {
  const [status, setStatus] = useState<Status>("checking");

  useEffect(() => {
    let done = false;
    const slow = setTimeout(() => !done && setStatus("slow"), 2500);
    fetch("/api/health")
      .then((r) => setStatus(r.ok ? "ok" : "down"))
      .catch(() => setStatus("down"))
      .finally(() => {
        done = true;
        clearTimeout(slow);
      });
    return () => clearTimeout(slow);
  }, []);

  const content: Record<Status, { dot: string; text: string }> = {
    checking: { dot: "bg-muted-2 animate-pulse", text: "Conectando con la API…" },
    slow: {
      dot: "bg-amber animate-pulse",
      text: "Despertando la API: está en un plan gratuito que se duerme sin uso. Puede tardar hasta un minuto.",
    },
    ok: { dot: "bg-green", text: "API conectada" },
    down: { dot: "bg-red", text: "La API no responde. Probá recargar en unos segundos." },
  };

  return (
    <p className="flex items-start gap-2.5 rounded-lg bg-surface-2 px-3 py-2.5 text-xs text-muted" aria-live="polite">
      <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${content[status].dot}`} aria-hidden />
      {content[status].text}
    </p>
  );
}
