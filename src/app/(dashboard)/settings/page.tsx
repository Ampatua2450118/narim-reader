import { redirect } from "next/navigation";
import { signOut } from "@/app/(auth)/actions";
import { ActionForm } from "@/components/settings/action-form";
import { createClient } from "@/lib/supabase/server";
import { clearHistory } from "@/services/reading/actions";
import { changePassword, deleteAccount, updateProfile } from "@/services/settings/actions";

const input = "w-full rounded-lg border border-white/10 bg-bg-2 px-3 py-2 text-sm";
const card = "space-y-3 rounded-2xl bg-card p-4";
const ghost = "rounded-lg border border-white/10 px-4 py-2 text-sm text-muted hover:text-fg";

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data } = await supabase.from("profiles").select("display_name").eq("id", user.id).maybeSingle();
  const name = (data as { display_name: string | null } | null)?.display_name ?? "";

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-2xl font-semibold">Settings</h1>

      <section className={card}>
        <h2 className="font-medium">Account</h2>
        <p className="text-sm text-muted">{user.email}</p>
        <ActionForm action={updateProfile} submitLabel="Save name">
          <label className="block space-y-1 text-sm"><span className="text-muted">Display name</span>
            <input name="displayName" defaultValue={name} required maxLength={50} className={input} /></label>
        </ActionForm>
      </section>

      <section className={card}>
        <h2 className="font-medium">Change password</h2>
        <ActionForm action={changePassword} submitLabel="Update password">
          <input name="password" type="password" required minLength={8} autoComplete="new-password" placeholder="New password" aria-label="New password" className={input} />
          <input name="confirm" type="password" required minLength={8} autoComplete="new-password" placeholder="Confirm password" aria-label="Confirm password" className={input} />
        </ActionForm>
      </section>

      <section className={card}>
        <h2 className="font-medium">Privacy and data</h2>
        <div className="flex flex-wrap gap-2">
          <a href="/api/export" download className={ghost}>Export my data</a>
          <form action={clearHistory}><button className={ghost}>Delete reading history</button></form>
          <form action={signOut}><button className={ghost}>Sign out</button></form>
        </div>
      </section>

      <section className={card}>
        <h2 className="font-medium text-red-400">Delete account</h2>
        <p className="text-sm text-muted">Permanently deletes your account, library, progress, and history.</p>
        <ActionForm action={deleteAccount} submitLabel="Delete my account" danger>
          <input name="confirm" required placeholder="Type DELETE to confirm" aria-label="Type DELETE to confirm" className={input} />
        </ActionForm>
      </section>
    </div>
  );
}
