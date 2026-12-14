"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { Notice } from "@/components/ui";
import { toolMap } from "@/lib/tools";

type Analytics = {
  updatedAt: string;
  pageViews: number;
  uniqueVisitors: number;
  sessions: number;
  activeVisitors: number;
  averageSessionDurationSeconds: number;
  daily: { date: string; views: number }[];
  topPages: { path: string; views: number }[];
  topTools: { slug: string; views: number }[];
  countries: { country: string; visitors: number }[];
  sources: { source: string; visits: number }[];
  feedback: {
    total: number;
    averageRating: number;
    ratings: number;
    kinds: { kind: string; total: number }[];
  };
  usefulnessVotes: { slug: string; votes: number }[];
  totalUsefulnessVotes: number;
};

const ranges = [
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
  { value: "90d", label: "90 days" },
  { value: "all", label: "All time" },
];

function NumberCard({ label, value, note, live = false }: { label: string; value: string; note: string; live?: boolean }) {
  return (
    <div className="panel p-5">
      <p className="flex items-center gap-2 text-[11.5px] uppercase tracking-[0.06em] text-ink-muted">
        {live && <span className="h-2 w-2 rounded-full bg-brand" aria-label="Live" />}
        {label}
      </p>
      <p className="stat-value mt-1 !text-[26px]">{value}</p>
      <p className="mt-0.5 text-[12px] text-ink-muted">{note}</p>
    </div>
  );
}

function RankedList({
  title,
  rows,
  empty,
}: {
  title: string;
  rows: { label: string; value: number; href?: string }[];
  empty: string;
}) {
  const maximum = Math.max(1, ...rows.map((row) => row.value));
  return (
    <section className="panel p-5">
      <h2 className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">{title}</h2>
      {rows.length === 0 ? (
        <p className="mt-3 text-[13.5px] text-ink-muted">{empty}</p>
      ) : (
        <ol className="mt-3 grid gap-3">
          {rows.map((row, index) => (
            <li key={`${row.label}-${index}`}>
              <div className="flex items-baseline justify-between gap-3 text-[13.5px]">
                {row.href ? (
                  <Link href={row.href} className="truncate hover:text-brand">
                    <span className="mono mr-2 text-ink-muted">{index + 1}</span>{row.label}
                  </Link>
                ) : (
                  <span className="truncate">
                    <span className="mono mr-2 text-ink-muted">{index + 1}</span>{row.label}
                  </span>
                )}
                <span className="mono shrink-0 text-ink-muted">{row.value.toLocaleString()}</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-3">
                <div className="h-full rounded-full bg-brand" style={{ width: `${(row.value / maximum) * 100}%` }} />
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function TrafficChart({ rows, monthly }: { rows: Analytics["daily"]; monthly: boolean }) {
  const points = rows.slice(-40);
  const max = Math.max(1, ...points.map((row) => row.views));
  const coordinates = points.map((row, index) => {
    const x = points.length < 2 ? 50 : 4 + (index / (points.length - 1)) * 92;
    const y = 44 - (row.views / max) * 38;
    return `${x},${y}`;
  });
  return (
    <section className="panel p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Page views over time</h2>
        <p className="text-[12px] text-ink-muted">{monthly ? "Monthly totals" : "Daily totals"}</p>
      </div>
      {points.length === 0 ? (
        <p className="mt-4 text-[13.5px] text-ink-muted">No page views in this period yet.</p>
      ) : (
        <>
          <div className="mt-4 h-44 w-full">
            <svg viewBox="0 0 100 50" role="img" aria-label="Page views traffic chart" className="h-full w-full overflow-visible">
              <title>Page views by {monthly ? "month" : "day"}</title>
              {[10, 22, 34, 46].map((y) => (
                <line key={y} x1="0" x2="100" y1={y} y2={y} stroke="currentColor" className="text-line" strokeWidth="0.35" />
              ))}
              {coordinates.length > 1 && (
                <polyline points={coordinates.join(" ")} fill="none" stroke="currentColor" className="text-brand" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
              )}
              {points.map((row, index) => {
                const [cx, cy] = coordinates[index].split(",");
                return <circle key={row.date} cx={cx} cy={cy} r="1.15" fill="currentColor" className="text-brand"><title>{row.date}: {row.views} views</title></circle>;
              })}
            </svg>
          </div>
          <div className="flex justify-between gap-2 text-[11px] text-ink-muted">
            <span>{points[0].date}</span>
            <span>{points.at(-1)?.date}</span>
          </div>
        </>
      )}
    </section>
  );
}

function countryLabel(code: string): string {
  if (code === "Unknown") return code;
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}

export function AnalyticDashboard() {
  const [range, setRange] = useState("30d");
  const [data, setData] = useState<Analytics | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const requestRef = useRef<AbortController | null>(null);

  const refresh = useCallback(async () => {
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    try {
      const response = await fetch(`/api/analytics?range=${range}`, { cache: "no-store", signal: controller.signal });
      const payload = (await response.json()) as Analytics & { error?: string };
      if (!response.ok) throw new Error(payload.error ?? `Analytics request failed (${response.status})`);
      setData(payload);
      setError(null);
    } catch (cause) {
      if (controller.signal.aborted) return;
      setError(cause instanceof Error ? cause.message : "Analytics could not be loaded.");
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    let disposed = false;
    queueMicrotask(() => {
      if (!disposed) void refresh();
    });
    const timer = window.setInterval(() => void refresh(), 30_000);
    return () => {
      disposed = true;
      window.clearInterval(timer);
      requestRef.current?.abort();
    };
  }, [refresh]);

  const usefulTools = data?.usefulnessVotes
    .map((row) => ({ tool: toolMap.get(row.slug), votes: row.votes }))
    .filter((row): row is { tool: NonNullable<typeof row.tool>; votes: number } => Boolean(row.tool));
  const voteTotal = data?.totalUsefulnessVotes ?? 0;
  const formatDuration = (seconds: number) => {
    if (seconds < 60) return `${Math.round(seconds)} sec`;
    const minutes = Math.floor(seconds / 60);
    return `${minutes} min ${Math.round(seconds % 60)} sec`;
  };

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-[13px] text-ink-soft">
          <span>Date range</span>
          <select
            className="select w-auto min-w-32"
            value={range}
            onChange={(event) => {
              setLoading(true);
              setRange(event.target.value);
            }}
          >
            {ranges.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </label>
        <div className="flex items-center gap-2 text-[12px] text-ink-muted" aria-live="polite">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setLoading(true);
              void refresh();
            }}
            disabled={loading}
          >
            <Icon name="refresh" size={14} /> Refresh
          </button>
          {data && <>Updated {new Date(data.updatedAt).toLocaleTimeString()}</>}
          {!data && loading && "Loading analytics…"}
        </div>
      </div>

      {error && <div className="mt-4"><Notice tone="error">{error}</Notice></div>}

      {data && (
        <>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <NumberCard label="Active visitors" value={data.activeVisitors.toLocaleString()} note="Seen in the last 2 minutes" live />
            <NumberCard label="Page views" value={data.pageViews.toLocaleString()} note="Selected date range" />
            <NumberCard label="Unique visitors" value={data.uniqueVisitors.toLocaleString()} note="Anonymous first-party ids" />
            <NumberCard label="Sessions" value={data.sessions.toLocaleString()} note="30 minutes of inactivity starts a new session" />
            <NumberCard label="Average session duration" value={formatDuration(data.averageSessionDurationSeconds)} note="Based on first and last page view" />
            <NumberCard label="Feedback reports" value={data.feedback.total.toLocaleString()} note={`${data.feedback.ratings} ratings · ${data.feedback.averageRating.toFixed(1)} / 5 average`} />
            <NumberCard label="Useful votes" value={voteTotal.toLocaleString()} note="Tools marked useful in this period" />
          </div>

          <div className="mt-4 grid gap-3 lg:grid-cols-2">
            <TrafficChart rows={data.daily} monthly={range === "all"} />
            <RankedList
              title="Most visited tools"
              empty="No tool visits recorded in this period."
              rows={data.topTools.map((row) => ({
                label: toolMap.get(row.slug)?.name ?? row.slug,
                value: row.views,
                href: toolMap.has(row.slug) ? `/tool/${row.slug}` : undefined,
              }))}
            />
          </div>
          <div className="mt-3 grid gap-3 lg:grid-cols-2">
            <RankedList title="Most viewed pages" empty="No page views recorded in this period." rows={data.topPages.map((row) => ({ label: row.path, value: row.views }))} />
            <RankedList title="Visitor countries" empty="Country data appears when the hosting proxy provides it." rows={data.countries.map((row) => ({ label: countryLabel(row.country), value: row.visitors }))} />
          </div>
          <div className="mt-3 grid gap-3 lg:grid-cols-2">
            <RankedList title="Traffic sources" empty="No referrers recorded in this period." rows={data.sources.map((row) => ({ label: row.source, value: row.visits }))} />
            <RankedList
              title="Most useful tools"
              empty="No usefulness votes recorded in this period."
              rows={(usefulTools ?? []).map(({ tool, votes }) => ({ label: tool.name, value: votes, href: `/tool/${tool.slug}` }))}
            />
          </div>
          <section className="panel mt-3 p-5">
            <h2 className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Feedback by type</h2>
            {data.feedback.kinds.length ? (
              <ul className="mt-3 flex flex-wrap gap-2">
                {data.feedback.kinds.map((row) => (
                  <li key={row.kind} className="chip">{row.kind}: <span className="mono ml-1">{row.total}</span></li>
                ))}
              </ul>
            ) : <p className="mt-3 text-[13.5px] text-ink-muted">No feedback submitted in this period.</p>}
          </section>
        </>
      )}
    </div>
  );
}
