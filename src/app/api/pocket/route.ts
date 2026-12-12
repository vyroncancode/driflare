import { NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { expenses } from "@/db/schema";
import { getSessionId } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  const { sessionId } = await getSessionId();
  const rows = await db
    .select()
    .from(expenses)
    .where(eq(expenses.sessionId, sessionId))
    .orderBy(desc(expenses.spentOn), desc(expenses.createdAt));

  return NextResponse.json({ expenses: rows });
}

export async function POST(request: Request) {
  const { sessionId } = await getSessionId();
  const body = (await request.json().catch(() => null)) as {
    label?: string;
    amountCents?: number;
    category?: string;
    spentOn?: string;
  } | null;

  const label = body?.label?.trim();
  const amountCents = Math.round(Number(body?.amountCents));
  if (!label) return NextResponse.json({ error: "A description is required" }, { status: 400 });
  if (!Number.isFinite(amountCents) || amountCents <= 0) {
    return NextResponse.json({ error: "The amount must be a positive number" }, { status: 400 });
  }

  const [expense] = await db
    .insert(expenses)
    .values({
      sessionId,
      label: label.slice(0, 200),
      amountCents,
      category: body?.category?.slice(0, 60) || "Other",
      spentOn: body?.spentOn || new Date().toISOString().slice(0, 10),
    })
    .returning();

  return NextResponse.json({ expense });
}

export async function DELETE(request: Request) {
  const { sessionId } = await getSessionId();
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "An id is required" }, { status: 400 });
  await db.delete(expenses).where(and(eq(expenses.id, id), eq(expenses.sessionId, sessionId)));
  return NextResponse.json({ ok: true });
}
