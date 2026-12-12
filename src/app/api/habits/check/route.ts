import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { habitChecks } from "@/db/schema";
import { getSessionId } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const { sessionId } = await getSessionId();
  const body = (await request.json().catch(() => null)) as {
    habitId?: string;
    day?: string;
    checked?: boolean;
  } | null;

  if (!body?.habitId || !body.day || !/^\d{4}-\d{2}-\d{2}$/.test(body.day)) {
    return NextResponse.json({ error: "A habit and a valid day are required" }, { status: 400 });
  }

  if (body.checked === false) {
    await db
      .delete(habitChecks)
      .where(
        and(
          eq(habitChecks.sessionId, sessionId),
          eq(habitChecks.habitId, body.habitId),
          eq(habitChecks.day, body.day),
        ),
      );
    return NextResponse.json({ ok: true, checked: false });
  }

  await db
    .insert(habitChecks)
    .values({ sessionId, habitId: body.habitId, day: body.day })
    .onConflictDoNothing();

  return NextResponse.json({ ok: true, checked: true });
}
