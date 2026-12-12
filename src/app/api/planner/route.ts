import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { plannerItems } from "@/db/schema";
import { getSessionId } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  const { sessionId } = await getSessionId();
  const items = await db
    .select()
    .from(plannerItems)
    .where(eq(plannerItems.sessionId, sessionId))
    .orderBy(plannerItems.day, plannerItems.createdAt);

  return NextResponse.json({
    items: items.map((item) => ({
      ...item,
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    })),
  });
}

export async function POST(request: Request) {
  const { sessionId } = await getSessionId();
  const body = (await request.json().catch(() => null)) as {
    title?: string;
    day?: string;
    time?: string | null;
    priority?: string;
    kind?: string;
  } | null;

  const title = body?.title?.trim();
  const day = body?.day || new Date().toISOString().slice(0, 10);
  if (!title) return NextResponse.json({ error: "A title is required" }, { status: 400 });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) {
    return NextResponse.json({ error: "The date must be YYYY-MM-DD" }, { status: 400 });
  }

  const [item] = await db
    .insert(plannerItems)
    .values({
      sessionId,
      title: title.slice(0, 300),
      day,
      time: body?.time || null,
      priority: ["low", "normal", "high"].includes(body?.priority ?? "")
        ? (body?.priority as string)
        : "normal",
      kind: ["task", "reminder", "event"].includes(body?.kind ?? "") ? (body?.kind as string) : "task",
    })
    .returning();

  return NextResponse.json({
    item: {
      ...item,
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    },
  });
}

export async function PATCH(request: Request) {
  const { sessionId } = await getSessionId();
  const body = (await request.json().catch(() => null)) as {
    id?: string;
    done?: boolean;
    day?: string;
    title?: string;
    priority?: string;
    time?: string | null;
  } | null;

  if (!body?.id) return NextResponse.json({ error: "An id is required" }, { status: 400 });

  const changes: Record<string, unknown> = { updatedAt: new Date() };
  if (typeof body.done === "boolean") changes.done = body.done;
  if (body.day && /^\d{4}-\d{2}-\d{2}$/.test(body.day)) changes.day = body.day;
  if (typeof body.title === "string" && body.title.trim()) changes.title = body.title.trim().slice(0, 300);
  if (body.priority && ["low", "normal", "high"].includes(body.priority)) changes.priority = body.priority;
  if (body.time !== undefined) changes.time = body.time || null;

  const [item] = await db
    .update(plannerItems)
    .set(changes)
    .where(and(eq(plannerItems.id, body.id), eq(plannerItems.sessionId, sessionId)))
    .returning();

  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({
    item: {
      ...item,
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    },
  });
}

export async function DELETE(request: Request) {
  const { sessionId } = await getSessionId();
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "An id is required" }, { status: 400 });
  await db
    .delete(plannerItems)
    .where(and(eq(plannerItems.id, id), eq(plannerItems.sessionId, sessionId)));
  return NextResponse.json({ ok: true });
}
