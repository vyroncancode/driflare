import { NextResponse } from "next/server";
import { db } from "@/db";
import { feedback } from "@/db/schema";
import { getSessionId } from "@/lib/session";
import { toolMap } from "@/lib/tools";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    kind?: string;
    toolSlug?: string;
    rating?: number;
    message?: string;
    email?: string;
  } | null;

  const message = body?.message?.trim();
  if (!message || message.length < 8) {
    return NextResponse.json({ error: "Please write at least 8 characters." }, { status: 400 });
  }
  const { sessionId } = await getSessionId();
  const kind = ["problem", "suggestion", "praise", "other"].includes(body?.kind ?? "") ? body!.kind! : "other";
  const toolSlug = body?.toolSlug && toolMap.has(body.toolSlug) ? body.toolSlug : null;

  const [row] = await db
    .insert(feedback)
    .values({
      sessionId,
      kind,
      toolSlug,
      rating: body?.rating ? Math.min(5, Math.max(1, Math.round(body.rating))) : null,
      message: message.slice(0, 4000),
      email: body?.email?.trim().slice(0, 200) || null,
    })
    .returning();

  const key = process.env.RESEND_API_KEY;
  if (key) {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL ?? "Driflare <onboarding@resend.dev>",
        to: ["nathanshako10@gmail.com"],
        subject: `[Driflare feedback] ${kind}${toolSlug ? ` · ${toolSlug}` : ""}`,
        text: `${message}\n\nReply to: ${body?.email ?? "not provided"}\nRating: ${body?.rating ?? "—"}`,
      }),
    }).catch(() => undefined);
  }

  return NextResponse.json({ ok: true, id: row.id });
}
