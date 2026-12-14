import { NextResponse } from "next/server";
import { db } from "@/db";
import { contactMessages } from "@/db/schema";

export const dynamic = "force-dynamic";

const INBOX = "nathanshako10@gmail.com";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    name?: string;
    email?: string;
    topic?: string;
    message?: string;
    website?: string;
  } | null;

  // Simple honeypot: real people never fill the hidden field.
  if (body?.website) {
    return NextResponse.json({ ok: true, delivered: false });
  }

  const name = body?.name?.trim();
  const email = body?.email?.trim();
  const message = body?.message?.trim();
  const topic = body?.topic?.trim() || "General";

  if (!name || name.length < 2) {
    return NextResponse.json({ error: "Please add your name." }, { status: 400 });
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Please add a valid email address." }, { status: 400 });
  }
  if (!message || message.length < 10) {
    return NextResponse.json({ error: "Please write at least 10 characters." }, { status: 400 });
  }

  let delivered = false;
  let deliveryNote = "Saved to the Driflare inbox.";

  const key = process.env.RESEND_API_KEY;
  if (key) {
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          authorization: `Bearer ${key}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.CONTACT_FROM_EMAIL ?? "Driflare <onboarding@resend.dev>",
          to: [INBOX],
          reply_to: email,
          subject: `[Driflare contact] ${topic} — ${name}`,
          text: `Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n\n${message}`,
        }),
      });
      delivered = response.ok;
      deliveryNote = delivered
        ? "Delivered to the Driflare inbox by email."
        : "Saved to the Driflare inbox. Email delivery is not configured yet.";
    } catch {
      deliveryNote = "Saved to the Driflare inbox. Email delivery failed.";
    }
  }

  let saved = false;
  let id: string | undefined;

  try {
    const [row] = await db
      .insert(contactMessages)
      .values({
        name: name.slice(0, 120),
        email: email.slice(0, 200),
        topic: topic.slice(0, 80),
        message: message.slice(0, 5000),
        delivered,
      })
      .returning();

    saved = true;
    id = row?.id;
  } catch (error) {
    console.error("[contact] Database save failed:", error);
  }

  // A database failure must not undo successful email delivery.
  if (!delivered && !saved) {
    return NextResponse.json(
      { error: "We couldn't deliver or save your message. Please try again." },
      { status: 500 },
    );
  }

  return NextResponse.json({
    ok: true,
    delivered,
    saved,
    ...(id ? { id } : {}),
    inbox: INBOX,
    note: delivered
      ? "Your message was emailed to the Driflare team."
      : "Your message was received and saved. Email delivery is currently unavailable.",
  });
}
