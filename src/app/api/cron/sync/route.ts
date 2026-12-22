import { NextResponse, type NextRequest } from "next/server";
import { enabledSources } from "@/services/sources/registry";
import { syncSource } from "@/services/sources/sync";

export const maxDuration = 60;

// Called by Vercel Cron (sends "Authorization: Bearer $CRON_SECRET") or manually with the same header.
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const results = [];
  for (const source of enabledSources()) results.push(await syncSource(source));
  return NextResponse.json({ data: results });
}
