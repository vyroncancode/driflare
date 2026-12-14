import { NextResponse } from "next/server";
import { db } from "@/db";
import { activeVisitors, pageViews } from "@/db/schema";
import { countryFromHostingHeaders, referrerOrigin } from "@/lib/analytics";
import { getSessionId, getVisitId } from "@/lib/session";
import { toolMap } from "@/lib/tools";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { path?: string; referrer?: string } | null;
  const path = body?.path?.startsWith("/") ? body.path.slice(0, 300) : "/";
  const { sessionId } = await getSessionId();
  const visitId = await getVisitId();
  const country = countryFromHostingHeaders(request.headers);
  const toolSlug = /^\/tool\/([\w-]+)/.exec(path)?.[1] ?? null;
  try {
    await db.insert(pageViews).values({
      sessionId,
      visitId,
      path,
      toolSlug: toolSlug && toolMap.has(toolSlug) ? toolSlug : null,
      referrer: referrerOrigin(body?.referrer),
      country,
    });
    await db
      .insert(activeVisitors)
      .values({ sessionId, country, lastSeen: new Date() })
      .onConflictDoUpdate({
        target: activeVisitors.sessionId,
        set: { country, lastSeen: new Date() },
      });
  } catch (error) {
    console.error("Analytics page-view tracking failed", error);
    return NextResponse.json({ error: "Could not record this page view." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
