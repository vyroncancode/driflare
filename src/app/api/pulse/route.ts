import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { pulseChecks } from "@/db/schema";
import { getSessionId } from "@/lib/session";

export const dynamic = "force-dynamic";

function normaliseUrl(raw: string): string | null {
  const candidate = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const parsed = new URL(candidate);
    if (!["http:", "https:"].includes(parsed.protocol)) return null;
    if (!parsed.hostname.includes(".")) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export async function GET() {
  const { sessionId } = await getSessionId();
  const rows = await db
    .select()
    .from(pulseChecks)
    .where(eq(pulseChecks.sessionId, sessionId))
    .orderBy(desc(pulseChecks.checkedAt))
    .limit(12);

  return NextResponse.json({
    checks: rows.map((row) => ({
      url: row.url,
      ok: row.ok,
      statusCode: row.statusCode,
      responseMs: row.responseMs,
      error: row.error,
      checkedAt: row.checkedAt.toISOString(),
    })),
  });
}

export async function POST(request: Request) {
  const { sessionId } = await getSessionId();
  const body = (await request.json().catch(() => null)) as { url?: string } | null;
  const url = normaliseUrl(body?.url ?? "");
  if (!url) {
    return NextResponse.json(
      { error: "Enter a valid address, for example https://example.com" },
      { status: 400 },
    );
  }

  const started = Date.now();
  let ok = false;
  let statusCode: number | null = null;
  let error: string | null = null;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);
    let response: Response;
    try {
      response = await fetch(url, {
        method: "GET",
        redirect: "follow",
        signal: controller.signal,
        headers: { "user-agent": "DriflarePulse/2.0 (+https://driflare.com)" },
        cache: "no-store",
      });
    } catch (firstError) {
      // Some origins reject HEAD-less GET probes from servers; retry once with HEAD.
      response = await fetch(url, {
        method: "HEAD",
        redirect: "follow",
        signal: controller.signal,
        headers: { "user-agent": "DriflarePulse/2.0 (+https://driflare.com)" },
        cache: "no-store",
      }).catch(() => {
        throw firstError;
      });
    }
    clearTimeout(timeout);
    statusCode = response.status;
    ok = response.status >= 200 && response.status < 400;
    await response.arrayBuffer().catch(() => undefined);
  } catch (cause) {
    error =
      cause instanceof Error
        ? cause.name === "AbortError"
          ? "No response within 10 seconds"
          : cause.message
        : "The request failed";
  }

  const responseMs = Date.now() - started;

  const [row] = await db
    .insert(pulseChecks)
    .values({ sessionId, url, ok, statusCode, responseMs, error })
    .returning();

  return NextResponse.json({
    url: row.url,
    ok: row.ok,
    statusCode: row.statusCode,
    responseMs: row.responseMs,
    error: row.error,
    checkedAt: row.checkedAt.toISOString(),
  });
}
