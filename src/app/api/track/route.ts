import { NextResponse } from "next/server";
import { db } from "@/db";
import { toolUsage } from "@/db/schema";
import { getSessionId } from "@/lib/session";
import { toolMap } from "@/lib/tools";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { slug?: string } | null;
  const slug = body?.slug ?? "";
  if (!toolMap.has(slug)) {
    return NextResponse.json({ error: "Unknown tool" }, { status: 400 });
  }
  const { sessionId } = await getSessionId();
  try {
    await db.insert(toolUsage).values({ sessionId, slug });
  } catch {
    return NextResponse.json({ ok: false });
  }
  return NextResponse.json({ ok: true });
}
