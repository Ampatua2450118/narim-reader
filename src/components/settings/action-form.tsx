"use client";

import { useActionState } from "react";
import type { ReactNode } from "react";
import type { FormState } from "@/app/(auth)/actions";

type Props = {
  action: (s: FormState, fd: FormData) => Promise<FormState>;
  submitLabel: string;
  danger?: boolean;
  children: ReactNode;
};

export function ActionForm({ action, submitLabel, danger, children }: Props) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className="space-y-3">
      {children}
      {state.error && <p role="alert" className="text-sm text-red-400">{state.error}</p>}
      {state.message && <p role="status" className="text-sm text-accent-2">{state.message}</p>}
      <button disabled={pending} className={`rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-60 ${danger ? "bg-red-600" : "bg-accent"}`}>
        {pending ? "Please wait…" : submitLabel}
      </button>
    </form>
  );
}
