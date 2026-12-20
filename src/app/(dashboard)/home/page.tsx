import { createClient } from "@/lib/supabase/server";

export default async function HomePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-semibold">Home</h1>
      <p className="text-muted">Signed in as {user?.email}. Dashboard sections arrive in Stage 3.</p>
    </section>
  );
}
