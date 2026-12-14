import { NextResponse } from "next/server";
import { db } from "@/db";
import { activeVisitors } from "@/db/schema";
import { countryFromHostingHeaders } from "@/lib/analytics";
import { getSessionId, getVisitId } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const { sessionId } = await getSessionId();
  await getVisitId();
  const country = countryFromHostingHeaders(request.headers);
  const lastSeen = new Date();
  try {
    await db
      .insert(activeVisitors)
      .values({ sessionId, country, lastSeen })
      .onConflictDoUpdate({
        target: activeVisitors.sessionId,
        set: { country, lastSeen },
      });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Analytics heartbeat failed", error);
    return NextResponse.json({ error: "Could not update visitor activity." }, { status: 500 });
  }
}
