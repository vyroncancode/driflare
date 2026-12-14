import { NextResponse } from "next/server";
import { db } from "@/db";
import { contactMessages } from "@/db/schema";

export const dynamic = "force-dynamic";

const INBOX = "nathanshako10@gmail.com";

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[char];
  });
}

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
          subject: `[Driflare] ${topic} — ${name}`,
          text: `New message received through Driflare\n\nName: ${name}\nEmail: ${email}\nTopic: ${topic}\n\nMessage:\n${message}`,
          html: `
    <div style="background:#f4f4f4;padding:32px 12px;font-family:Arial,Helvetica,sans-serif;color:#171717;">
      <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e5e5e5;border-radius:12px;overflow:hidden;">

        <div style="padding:25px 30px;background:#111111;color:#ffffff;">
          <div style="font-size:23px;font-weight:800;letter-spacing:2px;">DRIFLARE</div>
          <div style="font-size:11px;letter-spacing:1.5px;color:#bdbdbd;margin-top:7px;">NEW CONTACT MESSAGE</div>
        </div>

        <div style="padding:30px;">
          <h1 style="font-size:24px;line-height:1.3;margin:0 0 10px;">You've received a new message.</h1>
          <p style="font-size:14px;line-height:1.7;color:#666;margin:0 0 25px;">
            Someone has contacted the Driflare team through your website.
          </p>

          <div style="border:1px solid #e8e8e8;border-radius:9px;padding:20px;margin-bottom:20px;">
            <div style="font-size:10px;font-weight:bold;letter-spacing:1px;color:#888;">SENDER</div>
            <div style="font-size:16px;font-weight:bold;margin-top:8px;">${escapeHtml(name)}</div>
            <div style="font-size:13px;margin-top:5px;">
              <a href="mailto:${escapeHtml(email)}" style="color:#555;text-decoration:none;">${escapeHtml(email)}</a>
            </div>

            <div style="height:1px;background:#eeeeee;margin:18px 0;"></div>

            <div style="font-size:10px;font-weight:bold;letter-spacing:1px;color:#888;">TOPIC</div>
            <div style="font-size:14px;margin-top:8px;">${escapeHtml(topic)}</div>

            <div style="height:1px;background:#eeeeee;margin:18px 0;"></div>

            <div style="font-size:10px;font-weight:bold;letter-spacing:1px;color:#888;">MESSAGE</div>
            <div style="font-size:14px;line-height:1.8;margin-top:10px;white-space:pre-wrap;overflow-wrap:anywhere;">${escapeHtml(message)}</div>
          </div>

          <a href="mailto:${escapeHtml(email)}"
             style="display:inline-block;background:#111111;color:#ffffff;text-decoration:none;padding:13px 20px;border-radius:6px;font-size:13px;font-weight:bold;">
            Reply to sender
          </a>
        </div>

        <div style="padding:20px 30px;background:#fafafa;border-top:1px solid #eeeeee;">
          <div style="font-size:12px;font-weight:bold;letter-spacing:1px;">DRIFLARE</div>
          <div style="font-size:11px;color:#888;margin-top:6px;">A message notification from driflare.com</div>
        </div>

      </div>
    </div>
  `,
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
