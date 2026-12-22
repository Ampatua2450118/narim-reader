"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { loginSchema, registerSchema, resetSchema } from "@/lib/validation/auth";

export type FormState = { error?: string; message?: string };
const site = () => process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const field = (fd: FormData, k: string) => String(fd.get(k) ?? "");
const TOO_MANY: FormState = { error: "Too many attempts. Please wait a few minutes and try again." };

async function limited(scope: string, limit: number): Promise<boolean> {
  const r = rateLimit(`${scope}:${clientIp(await headers())}`, limit, 10 * 60_000);
  return !r.ok;
}

export async function signIn(_: FormState, fd: FormData): Promise<FormState> {
  if (await limited("login", 10)) return TOO_MANY;
  const parsed = loginSchema.safeParse({ email: field(fd, "email"), password: field(fd, "password") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: error.message };
  redirect("/home");
}

export async function signUp(_: FormState, fd: FormData): Promise<FormState> {
  if (await limited("register", 5)) return TOO_MANY;
  const parsed = registerSchema.safeParse({ email: field(fd, "email"), password: field(fd, "password") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    ...parsed.data,
    options: { emailRedirectTo: `${site()}/auth/callback` },
  });
  if (error) return { error: error.message };
  return { message: "Check your email to verify your account." };
}

export async function requestReset(_: FormState, fd: FormData): Promise<FormState> {
  if (await limited("reset", 5)) return TOO_MANY;
  const parsed = resetSchema.safeParse({ email: field(fd, "email") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${site()}/auth/callback?next=/settings`,
  });
  // Same response either way to avoid revealing which emails exist.
  return { message: "If that account exists, a reset link is on its way." };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
