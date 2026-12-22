import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { listSources } from "@/services/sources/registry";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({
    data: listSources().map((s) => ({ id: s.id, name: s.name, language: s.language, enabled: s.isEnabled() })),
  });
}
