import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { budgets } from "@/db/schema";
import { getSessionId } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  const { sessionId } = await getSessionId();
  const rows = await db.select().from(budgets).where(eq(budgets.sessionId, sessionId));
  return NextResponse.json({ budgets: rows });
}

export async function POST(request: Request) {
  const { sessionId } = await getSessionId();
  const body = (await request.json().catch(() => null)) as {
    category?: string;
    monthlyLimitCents?: number;
  } | null;

  const category = body?.category?.trim();
  const monthlyLimitCents = Math.round(Number(body?.monthlyLimitCents));
  if (!category) return NextResponse.json({ error: "A category is required" }, { status: 400 });
  if (!Number.isFinite(monthlyLimitCents) || monthlyLimitCents < 0) {
    return NextResponse.json({ error: "The limit must be zero or more" }, { status: 400 });
  }

  await db
    .insert(budgets)
    .values({ sessionId, category: category.slice(0, 60), monthlyLimitCents })
    .onConflictDoUpdate({
      target: [budgets.sessionId, budgets.category],
      set: { monthlyLimitCents },
    });

  const rows = await db.select().from(budgets).where(eq(budgets.sessionId, sessionId));
  return NextResponse.json({ budgets: rows });
}

export async function DELETE(request: Request) {
  const { sessionId } = await getSessionId();
  const category = new URL(request.url).searchParams.get("category");
  if (!category) return NextResponse.json({ error: "A category is required" }, { status: 400 });
  await db
    .delete(budgets)
    .where(and(eq(budgets.sessionId, sessionId), eq(budgets.category, category)));
  const rows = await db.select().from(budgets).where(eq(budgets.sessionId, sessionId));
  return NextResponse.json({ budgets: rows });
}
