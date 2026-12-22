"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { FormState } from "@/app/(auth)/actions";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

async function requireUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, user };
}

const profileSchema = z.object({ displayName: z.string().trim().min(1, "Enter a name").max(50) });
const passwordSchema = z.object({ password: z.string().min(8, "At least 8 characters").max(72), confirm: z.string() })
  .refine((d) => d.password === d.confirm, { message: "Passwords do not match", path: ["confirm"] });

export async function updateProfile(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = profileSchema.safeParse({ displayName: String(fd.get("displayName") ?? "") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("profiles").update({ display_name: parsed.data.displayName }).eq("id", user.id);
  if (error) return { error: "Could not save your profile." };
  revalidatePath("/settings");
  return { message: "Profile saved." };
}

export async function changePassword(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = passwordSchema.safeParse({ password: String(fd.get("password") ?? ""), confirm: String(fd.get("confirm") ?? "") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const { supabase } = await requireUser();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: error.message };
  return { message: "Password updated." };
}

// Deletes the auth user; every user-owned table cascades via foreign keys.
export async function deleteAccount(_: FormState, fd: FormData): Promise<FormState> {
  if (String(fd.get("confirm") ?? "") !== "DELETE") return { error: "Type DELETE to confirm." };
  const { supabase, user } = await requireUser();
  try {
    const { error } = await createAdminClient().auth.admin.deleteUser(user.id);
    if (error) return { error: "Could not delete the account." };
  } catch {
    return { error: "Account deletion is not configured on this server." };
  }
  await supabase.auth.signOut();
  redirect("/register");
}
