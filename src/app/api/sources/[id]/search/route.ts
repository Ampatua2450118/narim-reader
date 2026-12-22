import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getSource } from "@/services/sources/registry";

const query = z.object({ q: z.string().trim().min(1).max(100), page: z.coerce.number().int().min(1).max(50).catch(1) });

export async function GET(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = query.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (!parsed.success) return NextResponse.json({ error: "Invalid query" }, { status: 400 });

  const source = getSource((await ctx.params).id);
  if (!source) return NextResponse.json({ error: "Unknown source" }, { status: 404 });
  if (!source.isEnabled()) return NextResponse.json({ error: "Source is not enabled" }, { status: 503 });
  try {
    return NextResponse.json({ data: await source.search(parsed.data.q, parsed.data.page) });
  } catch {
    return NextResponse.json({ error: "Source request failed" }, { status: 502 });
  }
}
