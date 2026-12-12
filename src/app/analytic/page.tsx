import type { Metadata } from "next";
import Link from "next/link";
import { count, desc, eq, gt, sql } from "drizzle-orm";
import { db } from "@/db";
import { pageViews, toolLoves, toolUsage, feedback } from "@/db/schema";
import { Icon } from "@/components/icons";
import { categories, toolMap, tools, toolsInCategory, type Tool } from "@/lib/tools";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Platform analytics",
  description:
    "Live numbers for Driflare: page views, sessions, the most visited tools and the tools people mark as useful.",
  alternates: { canonical: "/analytic" },
  robots: { index: false, follow: false },
};

type Row = { slug: string; value: number };

async function safe<T>(promise: Promise<T>, fallback: T): Promise<T> {
  try {
    return await promise;
  } catch {
    return fallback;
  }
}

async function loadStats() {
  const sinceWeek = new Date(Date.now() - 7 * 86400000);
  const sinceMonth = new Date(Date.now() - 30 * 86400000);
  const empty: Row[] = [];

  const [totalViews, weekViews, sessions, toolViews, loves, opens, notes] = await Promise.all([
    safe(db.select({ value: count() }).from(pageViews).then((rows) => Number(rows[0]?.value ?? 0)), 0),
    safe(
      db
        .select({ value: count() })
        .from(pageViews)
        .where(gt(pageViews.createdAt, sinceWeek))
        .then((rows) => Number(rows[0]?.value ?? 0)),
      0,
    ),
    safe(
      db
        .select({ value: sql<number>`count(distinct ${pageViews.sessionId})` })
        .from(pageViews)
        .then((rows) => Number(rows[0]?.value ?? 0)),
      0,
    ),
    safe(
      db
        .select({ slug: pageViews.toolSlug, value: count() })
        .from(pageViews)
        .where(sql`${pageViews.toolSlug} is not null`)
        .groupBy(pageViews.toolSlug)
        .orderBy(desc(count()))
        .limit(10)
        .then((rows) => rows.map((row) => ({ slug: row.slug ?? "", value: Number(row.value) }))),
      empty,
    ),
    safe(
      db
        .select({ slug: toolLoves.slug, value: count() })
        .from(toolLoves)
        .groupBy(toolLoves.slug)
        .orderBy(desc(count()))
        .limit(10)
        .then((rows) => rows.map((row) => ({ slug: row.slug, value: Number(row.value) }))),
      empty,
    ),
    safe(
      db
        .select({ slug: toolUsage.slug, value: count() })
        .from(toolUsage)
        .where(gt(toolUsage.createdAt, sinceMonth))
        .groupBy(toolUsage.slug)
        .orderBy(desc(count()))
        .limit(10)
        .then((rows) => rows.map((row) => ({ slug: row.slug, value: Number(row.value) }))),
      empty,
    ),
    safe(
      db.select({ value: count() }).from(feedback).then((rows) => Number(rows[0]?.value ?? 0)),
      0,
    ),
  ]);

  return { totalViews, weekViews, sessions, toolViews, loves, opens, notes };
}

function Bar({ value, max }: { value: number; max: number }) {
  const percent = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-3">
      <div className="h-full rounded-full bg-brand" style={{ width: `${Math.max(percent, 2)}%` }} />
    </div>
  );
}

function ToolTable({ rows, label }: { rows: Row[]; label: string }) {
  const max = Math.max(1, ...rows.map((row) => row.value));
  return (
    <div className="panel p-5">
      <h2 className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">{label}</h2>
      {rows.length === 0 ? (
        <p className="mt-3 text-[13.5px] text-ink-muted">No data yet. Numbers appear as people use the site.</p>
      ) : (
        <ul className="mt-3 grid gap-3">
          {rows.map((row, index) => {
            const tool: Tool | undefined = toolMap.get(row.slug);
            if (!tool) return null;
            return (
              <li key={row.slug}>
                <div className="flex items-baseline justify-between gap-3 text-[13.5px]">
                  <Link href={`/tool/${tool.slug}`} className="truncate hover:text-brand">
                    <span className="mono mr-2 text-ink-muted">{index + 1}</span>
                    {tool.name}
                  </Link>
                  <span className="mono shrink-0 text-ink-muted">{row.value.toLocaleString()}</span>
                </div>
                <Bar value={row.value} max={max} />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default async function AnalyticPage() {
  const stats = await loadStats();
  const categoryTotals = categories.map((category) => ({
    ...category,
    total: toolsInCategory(category.slug).length,
  }));
  const loved = stats.loves[0];

  const cards = [
    { label: "Page views", value: stats.totalViews.toLocaleString(), sub: "all time" },
    { label: "Views this week", value: stats.weekViews.toLocaleString(), sub: "last 7 days" },
    { label: "Unique sessions", value: stats.sessions.toLocaleString(), sub: "anonymous" },
    { label: "Feedback reports", value: stats.notes.toLocaleString(), sub: "problems and ideas" },
  ];

  return (
    <div className="container-page pt-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mono text-[12px] uppercase tracking-[0.14em] text-ink-muted">Analytics</p>
          <h1 className="heading mt-2 text-[30px] leading-tight sm:text-[36px]">How Driflare is used</h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-soft">
            Counts are collected anonymously. No accounts, no cookies from third parties, no personal
            data — just which pages opened and which tools people marked as useful.
          </p>
        </div>
        <Link href="/tools" className="btn btn-secondary btn-sm">
          <Icon name="grid" size={14} />
          Browse {tools.length} tools
        </Link>
      </header>

      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="panel p-5">
            <p className="text-[11.5px] uppercase tracking-[0.06em] text-ink-muted">{card.label}</p>
            <p className="stat-value mt-1 !text-[26px]">{card.value}</p>
            <p className="mt-0.5 text-[12px] text-ink-muted">{card.sub}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-3 lg:grid-cols-2">
        <ToolTable rows={stats.toolViews} label="Most visited tools" />
        <ToolTable rows={stats.loves} label="Most loved tools" />
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        <ToolTable rows={stats.opens} label="Most opened in the last 30 days" />

        <div className="panel p-5">
          <h2 className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Coverage by category</h2>
          <ul className="mt-3 grid gap-2.5">
            {categoryTotals.map((category) => (
              <li key={category.slug} className="flex items-center justify-between gap-3 text-[13.5px]">
                <Link href={category.path} className="hover:text-brand">
                  {category.name}
                </Link>
                <span className="mono text-ink-muted">{category.total}</span>
              </li>
            ))}
          </ul>
          {loved && (
            <p className="mt-4 text-[13px] text-ink-soft">
              Most loved so far: <span className="font-medium">{toolMap.get(loved.slug)?.name ?? loved.slug}</span>{" "}
              with {loved.value} {loved.value === 1 ? "mark" : "marks"}.
            </p>
          )}
        </div>
      </div>

      <p className="mt-6 text-[12.5px] text-ink-muted">
        This page is intentionally excluded from search engines. It reports real usage only — nothing
        here is estimated or simulated.
      </p>
    </div>
  );
}
