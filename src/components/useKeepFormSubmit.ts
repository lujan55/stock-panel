"use client";

import { startTransition, type FormEvent } from "react";

/**
 * React 19 resetea un <form action={...}> después de cada envío. En formularios largos eso
 * borra lo que escribió la persona justo cuando la API devuelve un error. Con este onSubmit
 * la acción se dispara igual, pero el formulario conserva sus valores.
 */
export function useKeepFormSubmit(dispatch: (fd: FormData) => void) {
  return (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => dispatch(fd));
  };
}
