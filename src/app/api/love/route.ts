import { NextResponse } from "next/server";
import { and, count, eq } from "drizzle-orm";
import { db } from "@/db";
import { toolLoves } from "@/db/schema";
import { getSessionId } from "@/lib/session";
import { toolMap } from "@/lib/tools";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get("slug");
  const { sessionId } = await getSessionId();
  if (!slug) {
    const saved = await db
      .select({ slug: toolLoves.slug })
      .from(toolLoves)
      .where(eq(toolLoves.sessionId, sessionId));
    return NextResponse.json({
      slugs: [...new Set(saved.map((row) => row.slug).filter((savedSlug) => toolMap.has(savedSlug)))],
    });
  }
  if (!toolMap.has(slug)) {
    return NextResponse.json({ error: "Unknown tool" }, { status: 400 });
  }
  const [total] = await db.select({ value: count() }).from(toolLoves).where(eq(toolLoves.slug, slug));
  const mine = await db
    .select()
    .from(toolLoves)
    .where(and(eq(toolLoves.sessionId, sessionId), eq(toolLoves.slug, slug)));
  return NextResponse.json({ slug, loves: Number(total.value), loved: mine.length > 0 });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { slug?: string; loved?: boolean } | null;
  const slug = body?.slug ?? "";
  if (!toolMap.has(slug)) return NextResponse.json({ error: "Unknown tool" }, { status: 400 });
  const { sessionId } = await getSessionId();

  if (body?.loved === false) {
    await db.delete(toolLoves).where(and(eq(toolLoves.sessionId, sessionId), eq(toolLoves.slug, slug)));
  } else {
    await db.insert(toolLoves).values({ sessionId, slug }).onConflictDoNothing();
  }
  const [total] = await db.select({ value: count() }).from(toolLoves).where(eq(toolLoves.slug, slug));
  return NextResponse.json({ slug, loves: Number(total.value), loved: body?.loved !== false });
}
