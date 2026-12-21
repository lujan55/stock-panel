"use client";

import { useActionState, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { login } from "@/app/actions";
import { SubmitButton } from "@/components/SubmitButton";
import { useKeepFormSubmit } from "@/components/useKeepFormSubmit";
import { ErrorNote, Field } from "@/components/ui";

const DEMO = [
  { label: "Admin", email: "admin@demo.com", description: "Gestiona productos y ve ventas" },
  { label: "Vendedor", email: "staff@demo.com", description: "Toma pedidos y repone stock" },
];

export function LoginForm() {
  const params = useSearchParams();
  const [state, action, pending] = useActionState(login, {});
  const onSubmit = useKeepFormSubmit(action);
  const formRef = useRef<HTMLFormElement>(null);

  function fillDemo(email: string) {
    const form = formRef.current;
    if (!form) return;
    (form.elements.namedItem("email") as HTMLInputElement).value = email;
    (form.elements.namedItem("password") as HTMLInputElement).value = "demo1234";
    form.requestSubmit();
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-2">
        {DEMO.map((d) => (
          <button
            key={d.email}
            type="button"
            onClick={() => fillDemo(d.email)}
            className="rounded-lg border border-border-strong bg-surface p-3 text-left transition-colors hover:border-brand hover:bg-brand-soft"
          >
            <span className="block text-sm font-medium">Entrar como {d.label}</span>
            <span className="mt-0.5 block text-xs text-muted">{d.description}</span>
          </button>
        ))}
      </div>

      <div className="my-6 flex items-center gap-3 text-xs text-muted-2">
        <span className="h-px flex-1 bg-border" />o con email<span className="h-px flex-1 bg-border" />
      </div>

      <form ref={formRef} onSubmit={onSubmit} className="space-y-4">
        <input type="hidden" name="next" value={params.get("next") ?? "/"} />
        {params.get("expired") ? <ErrorNote message="Tu sesión venció. Ingresá de nuevo." /> : null}
        <Field label="Email">
          <input name="email" type="email" autoComplete="username" required className="field" placeholder="admin@demo.com" />
        </Field>
        <Field label="Contraseña">
          <input name="password" type="password" autoComplete="current-password" required className="field" />
        </Field>
        <ErrorNote message={state.error} />
        <SubmitButton pending={pending} pendingText="Ingresando…" className="w-full">
          Ingresar
        </SubmitButton>
      </form>
    </>
  );
}
