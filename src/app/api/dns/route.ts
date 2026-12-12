import { NextResponse } from "next/server";
import { promises as dns } from "node:dns";

export const dynamic = "force-dynamic";

const clean = (value: string) =>
  value.replace(/^https?:\/\//i, "").replace(/\/.*$/, "").replace(/:\d+$/, "").trim().toLowerCase();

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { domain?: string } | null;
  const domain = clean(body?.domain ?? "");

  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(domain)) {
    return NextResponse.json({ error: "Enter a domain such as example.com" }, { status: 400 });
  }

  const types = ["A", "AAAA", "MX", "TXT", "NS", "CNAME"] as const;
  const resolvers: Record<(typeof types)[number], () => Promise<unknown>> = {
    A: () => dns.resolve4(domain),
    AAAA: () => dns.resolve6(domain),
    MX: () => dns.resolveMx(domain),
    TXT: () => dns.resolveTxt(domain),
    NS: () => dns.resolveNs(domain),
    CNAME: () => dns.resolveCname(domain),
  };

  const records = await Promise.all(
    types.map(async (type) => {
      try {
        const result = await resolvers[type]();
        const values = (result as unknown[]).map((entry) => {
          if (Array.isArray(entry)) return entry.join("");
          if (entry && typeof entry === "object" && "exchange" in entry) {
            const record = entry as { exchange: string; priority: number };
            return `${record.priority} ${record.exchange}`;
          }
          return String(entry);
        });
        return { type, values };
      } catch (cause) {
        return {
          type,
          values: [] as string[],
          error:
            cause && typeof cause === "object" && "code" in cause
              ? String((cause as { code: unknown }).code)
              : "Lookup failed",
        };
      }
    }),
  );

  return NextResponse.json({ domain, records });
}
