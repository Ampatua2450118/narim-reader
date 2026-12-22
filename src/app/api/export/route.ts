import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { rateLimit } from "@/lib/rate-limit";

const TABLES = ["profiles", "user_settings", "categories", "library", "reading_progress", "reading_history"] as const;

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!rateLimit(`export:${user.id}`, 5, 3_600_000).ok) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }
  const out: Record<string, unknown> = { exported_at: new Date().toISOString(), email: user.email };
  for (const t of TABLES) {
    // RLS limits each query to this user's rows; profiles is keyed by id.
    const { data } = await supabase.from(t).select("*").eq(t === "profiles" ? "id" : "user_id", user.id);
    out[t] = data ?? [];
  }
  return new NextResponse(JSON.stringify(out, null, 2), {
    headers: { "Content-Type": "application/json", "Content-Disposition": 'attachment; filename="manga-reader-export.json"' },
  });
}
