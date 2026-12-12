import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { url?: string } | null;
  const raw = body?.url?.trim() ?? "";
  const target = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;

  let url: URL;
  try {
    url = new URL(target);
    if (!["http:", "https:"].includes(url.protocol)) throw new Error("bad protocol");
  } catch {
    return NextResponse.json({ error: "Enter a valid URL, for example https://example.com" }, { status: 400 });
  }

  const started = Date.now();
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12_000);
    const response = await fetch(url.toString(), {
      redirect: "follow",
      signal: controller.signal,
      cache: "no-store",
      headers: { "user-agent": "DriflareHeaders/2.0 (+https://driflare.com)" },
    });
    clearTimeout(timeout);
    const headers: [string, string][] = [];
    response.headers.forEach((value, key) => {
      headers.push([key, value]);
    });
    headers.sort((a, b) => a[0].localeCompare(b[0]));

    return NextResponse.json({
      url: url.toString(),
      finalUrl: response.url,
      status: response.status,
      statusText: response.statusText,
      responseMs: Date.now() - started,
      headers,
    });
  } catch (cause) {
    return NextResponse.json(
      {
        error:
          cause instanceof Error && cause.name === "AbortError"
            ? "The server did not respond within 12 seconds."
            : `The request failed: ${cause instanceof Error ? cause.message : "unknown error"}`,
      },
      { status: 502 },
    );
  }
}
