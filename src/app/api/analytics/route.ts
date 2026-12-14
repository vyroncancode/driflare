import { NextResponse } from "next/server";
import { and, asc, count, desc, gte, gt, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { activeVisitors, feedback, pageViews, toolLoves } from "@/db/schema";
import { visitSource } from "@/lib/analytics";

export const dynamic = "force-dynamic";

const ranges = ["7d", "30d", "90d", "all"] as const;
type Range = (typeof ranges)[number];

export async function GET(request: Request) {
  const requestedRange = new URL(request.url).searchParams.get("range");
  const range: Range = ranges.includes(requestedRange as Range) ? (requestedRange as Range) : "30d";
  const now = new Date();
  const days = range === "7d" ? 7 : range === "90d" ? 90 : 30;
  const start = range === "all" ? null : new Date(now.getTime() - days * 86_400_000);
  const whereViews = start ? gte(pageViews.createdAt, start) : undefined;
  const whereFeedback = start ? gte(feedback.createdAt, start) : undefined;
  const whereLoves = start ? gte(toolLoves.createdAt, start) : undefined;
  const activeSince = new Date(now.getTime() - 2 * 60_000);
  const dateBucket =
    range === "all"
      ? sql`date_trunc('month', ${pageViews.createdAt})`
      : sql`date_trunc('day', ${pageViews.createdAt})`;
  const dateFormat = range === "all" ? "YYYY-MM" : "YYYY-MM-DD";
  const dateFilter = start ? sql`${pageViews.createdAt} >= ${start}` : sql`true`;

  try {
    const [
      [totals],
      [active],
      [sessionDuration],
      daily,
      topPages,
      topTools,
      countries,
      [unknownCountry],
      referrers,
      [directTraffic],
      [feedbackTotals],
      feedbackKinds,
      votes,
      [voteTotal],
    ] = await Promise.all([
      db
        .select({
          pageViews: count(),
          uniqueVisitors: sql<number>`count(distinct ${pageViews.sessionId})`,
          sessions: sql<number>`count(distinct coalesce(${pageViews.visitId}, ${pageViews.sessionId}))`,
        })
        .from(pageViews)
        .where(whereViews),
      db.select({ value: count() }).from(activeVisitors).where(gt(activeVisitors.lastSeen, activeSince)),
      db
        .select({
          value: sql<number>`coalesce(avg(extract(epoch from (sessions.last_page - sessions.first_page))), 0)`,
        })
        .from(sql`(
          select min(created_at) as first_page, max(created_at) as last_page
          from page_views
          where ${dateFilter} and visit_id is not null
          group by visit_id
        ) as sessions`),
      db
        .select({
          date: sql<string>`to_char(${dateBucket}, ${dateFormat})`,
          views: count(),
        })
        .from(pageViews)
        .where(whereViews)
        .groupBy(dateBucket)
        .orderBy(dateBucket),
      db
        .select({ path: pageViews.path, views: count() })
        .from(pageViews)
        .where(whereViews)
        .groupBy(pageViews.path)
        .orderBy(desc(count()))
        .limit(10),
      db
        .select({ slug: pageViews.toolSlug, views: count() })
        .from(pageViews)
        .where(and(whereViews, sql`${pageViews.toolSlug} is not null`))
        .groupBy(pageViews.toolSlug)
        .orderBy(desc(count()))
        .limit(10),
      db
        .select({ country: pageViews.country, visitors: sql<number>`count(distinct ${pageViews.sessionId})` })
        .from(pageViews)
        .where(and(whereViews, sql`${pageViews.country} is not null`))
        .groupBy(pageViews.country)
        .orderBy(desc(sql<number>`count(distinct ${pageViews.sessionId})`))
        .limit(10),
      db
        .select({ visitors: sql<number>`count(distinct ${pageViews.sessionId})` })
        .from(pageViews)
        .where(and(whereViews, isNull(pageViews.country))),
      db
        .select({ referrer: pageViews.referrer, visits: count() })
        .from(pageViews)
        .where(and(whereViews, sql`${pageViews.referrer} is not null`))
        .groupBy(pageViews.referrer)
        .orderBy(desc(count()))
        .limit(30),
      db
        .select({ visits: count() })
        .from(pageViews)
        .where(and(whereViews, isNull(pageViews.referrer))),
      db
        .select({
          total: count(),
          averageRating: sql<number>`coalesce(avg(${feedback.rating}), 0)`,
          ratings: sql<number>`count(${feedback.rating})`,
        })
        .from(feedback)
        .where(whereFeedback),
      db
        .select({ kind: feedback.kind, total: count() })
        .from(feedback)
        .where(whereFeedback)
        .groupBy(feedback.kind)
        .orderBy(desc(count())),
      db
        .select({ slug: toolLoves.slug, votes: count() })
        .from(toolLoves)
        .where(whereLoves)
        .groupBy(toolLoves.slug)
        .orderBy(desc(count()), asc(toolLoves.slug))
        .limit(10),
      db.select({ value: count() }).from(toolLoves).where(whereLoves),
    ]);

    const sourceCounts = new Map<string, number>();
    if (Number(directTraffic.visits) > 0) sourceCounts.set("Direct", Number(directTraffic.visits));
    for (const row of referrers) {
      const source = visitSource(row.referrer);
      sourceCounts.set(source, (sourceCounts.get(source) ?? 0) + Number(row.visits));
    }

    return NextResponse.json({
      range,
      updatedAt: now.toISOString(),
      pageViews: Number(totals.pageViews),
      uniqueVisitors: Number(totals.uniqueVisitors),
      sessions: Number(totals.sessions),
      activeVisitors: Number(active.value),
      averageSessionDurationSeconds: Number(sessionDuration.value),
      daily: daily.map((row) => ({ date: row.date, views: Number(row.views) })),
      topPages: topPages.map((row) => ({ path: row.path, views: Number(row.views) })),
      topTools: topTools.map((row) => ({ slug: row.slug ?? "", views: Number(row.views) })),
      countries: [
        ...countries.map((row) => ({ country: row.country ?? "Unknown", visitors: Number(row.visitors) })),
        ...(Number(unknownCountry.visitors) > 0
          ? [{ country: "Unknown", visitors: Number(unknownCountry.visitors) }]
          : []),
      ],
      sources: [...sourceCounts.entries()]
        .map(([source, visits]) => ({ source, visits }))
        .sort((a, b) => b.visits - a.visits)
        .slice(0, 10),
      feedback: {
        total: Number(feedbackTotals.total),
        averageRating: Number(feedbackTotals.averageRating),
        ratings: Number(feedbackTotals.ratings),
        kinds: feedbackKinds.map((row) => ({ kind: row.kind, total: Number(row.total) })),
      },
      usefulnessVotes: votes.map((row) => ({ slug: row.slug, votes: Number(row.votes) })),
      totalUsefulnessVotes: Number(voteTotal.value),
    });
  } catch (error) {
    console.error("Analytics query failed", error);
    return NextResponse.json(
      { error: "Analytics data is unavailable. Check the database connection and apply the analytics migration." },
      { status: 500 },
    );
  }
}
