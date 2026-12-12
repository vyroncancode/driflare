import { NextResponse } from "next/server";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { habitChecks, habits } from "@/db/schema";
import { getSessionId } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  const { sessionId } = await getSessionId();
  const rows = await db
    .select()
    .from(habits)
    .where(eq(habits.sessionId, sessionId))
    .orderBy(asc(habits.createdAt));
  const checks = await db
    .select()
    .from(habitChecks)
    .where(eq(habitChecks.sessionId, sessionId));

  return NextResponse.json({
    habits: rows.map((habit) => ({ id: habit.id, name: habit.name, createdAt: habit.createdAt.toISOString() })),
    checks: checks.map((check) => ({ habitId: check.habitId, day: check.day })),
  });
}

export async function POST(request: Request) {
  const { sessionId } = await getSessionId();
  const body = (await request.json().catch(() => null)) as { name?: string } | null;
  const name = body?.name?.trim();
  if (!name) return NextResponse.json({ error: "A habit name is required" }, { status: 400 });

  const [habit] = await db
    .insert(habits)
    .values({ sessionId, name: name.slice(0, 120) })
    .returning();

  return NextResponse.json({
    habit: { id: habit.id, name: habit.name, createdAt: habit.createdAt.toISOString() },
  });
}

export async function DELETE(request: Request) {
  const { sessionId } = await getSessionId();
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "An id is required" }, { status: 400 });
  await db.delete(habits).where(and(eq(habits.id, id), eq(habits.sessionId, sessionId)));
  await db.delete(habitChecks).where(and(eq(habitChecks.habitId, id), eq(habitChecks.sessionId, sessionId)));
  return NextResponse.json({ ok: true });
}
