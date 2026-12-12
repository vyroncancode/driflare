import { NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { notes } from "@/db/schema";
import { getSessionId } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  const { sessionId } = await getSessionId();
  const rows = await db
    .select()
    .from(notes)
    .where(eq(notes.sessionId, sessionId))
    .orderBy(desc(notes.updatedAt));

  return NextResponse.json({
    notes: rows.map((note) => ({
      ...note,
      createdAt: note.createdAt.toISOString(),
      updatedAt: note.updatedAt.toISOString(),
    })),
  });
}

export async function POST(request: Request) {
  const { sessionId } = await getSessionId();
  const body = (await request.json().catch(() => ({}))) as { title?: string; content?: string };
  const [note] = await db
    .insert(notes)
    .values({
      sessionId,
      title: body.title?.slice(0, 200) || "Untitled note",
      content: body.content ?? "",
    })
    .returning();

  return NextResponse.json({
    note: {
      ...note,
      createdAt: note.createdAt.toISOString(),
      updatedAt: note.updatedAt.toISOString(),
    },
  });
}

export async function PATCH(request: Request) {
  const { sessionId } = await getSessionId();
  const body = (await request.json().catch(() => null)) as {
    id?: string;
    title?: string;
    content?: string;
    pinned?: boolean;
  } | null;

  if (!body?.id) return NextResponse.json({ error: "An id is required" }, { status: 400 });

  const changes: Record<string, unknown> = { updatedAt: new Date() };
  if (typeof body.title === "string") changes.title = body.title.slice(0, 200) || "Untitled note";
  if (typeof body.content === "string") changes.content = body.content.slice(0, 200_000);
  if (typeof body.pinned === "boolean") changes.pinned = body.pinned;

  const [note] = await db
    .update(notes)
    .set(changes)
    .where(and(eq(notes.id, body.id), eq(notes.sessionId, sessionId)))
    .returning();

  if (!note) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({
    note: {
      ...note,
      createdAt: note.createdAt.toISOString(),
      updatedAt: note.updatedAt.toISOString(),
    },
  });
}

export async function DELETE(request: Request) {
  const { sessionId } = await getSessionId();
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "An id is required" }, { status: 400 });
  await db.delete(notes).where(and(eq(notes.id, id), eq(notes.sessionId, sessionId)));
  return NextResponse.json({ ok: true });
}
