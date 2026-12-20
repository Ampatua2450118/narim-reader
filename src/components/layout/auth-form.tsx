"use client";

import { useActionState } from "react";
import Link from "next/link";
import type { FormState } from "@/app/(auth)/actions";

type Props = {
  title: string;
  action: (s: FormState, fd: FormData) => Promise<FormState>;
  submitLabel: string;
  withPassword?: boolean;
  footer: { text: string; href: string; label: string };
  extraLink?: { href: string; label: string };
};

const input = "w-full rounded-lg border border-white/10 bg-bg-2 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent";

export function AuthForm({ title, action, submitLabel, withPassword = true, footer, extraLink }: Props) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className="w-full max-w-sm space-y-4 rounded-2xl bg-card p-6">
      <h1 className="text-xl font-semibold">{title}</h1>
      <label className="block space-y-1 text-sm">
        <span className="text-muted">Email</span>
        <input name="email" type="email" required autoComplete="email" className={input} />
      </label>
      {withPassword && (
        <label className="block space-y-1 text-sm">
          <span className="text-muted">Password</span>
          <input name="password" type="password" required minLength={8} autoComplete="current-password" className={input} />
        </label>
      )}
      {state.error && <p role="alert" className="text-sm text-red-400">{state.error}</p>}
      {state.message && <p role="status" className="text-sm text-accent-2">{state.message}</p>}
      <button disabled={pending} className="w-full rounded-lg bg-accent py-2 text-sm font-medium disabled:opacity-60">
        {pending ? "Please wait…" : submitLabel}
      </button>
      {extraLink && <Link href={extraLink.href} className="block text-center text-xs text-muted hover:text-fg">{extraLink.label}</Link>}
      <p className="text-center text-sm text-muted">
        {footer.text} <Link href={footer.href} className="text-accent-2">{footer.label}</Link>
      </p>
    </form>
  );
}
