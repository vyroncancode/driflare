import { NextResponse } from "next/server";
import { db } from "@/db";
import { pageViews } from "@/db/schema";
import { getSessionId } from "@/lib/session";
import { toolMap } from "@/lib/tools";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { path?: string; referrer?: string } | null;
  const path = (body?.path ?? "/").slice(0, 300);
  const { sessionId } = await getSessionId();
  const toolSlug = /^\/tool\/([\w-]+)/.exec(path)?.[1] ?? null;
  try {
    await db.insert(pageViews).values({
      sessionId,
      path,
      toolSlug: toolSlug && toolMap.has(toolSlug) ? toolSlug : null,
      referrer: body?.referrer?.slice(0, 300) ?? null,
    });
  } catch {
    return NextResponse.json({ ok: false });
  }
  return NextResponse.json({ ok: true });
}
