import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { AnalyticDashboard } from "@/components/analytic-dashboard";
import { tools } from "@/lib/tools";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Platform analytics",
  description:
    "Live numbers for Driflare: page views, visitors, sessions, traffic sources and the tools people mark as useful.",
  alternates: { canonical: "/analytic" },
  robots: { index: false, follow: false },
};

export default function AnalyticPage() {
  return (
    <div className="container-page pt-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mono text-[12px] uppercase tracking-[0.14em] text-ink-muted">Analytics</p>
          <h1 className="heading mt-2 text-[30px] leading-tight sm:text-[36px]">How Driflare is used</h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-soft">
            Anonymous traffic and feedback totals. Visitor IP addresses are never stored; country
            information is used only when supplied by the hosting proxy.
          </p>
        </div>
        <Link href="/tools" className="btn btn-secondary btn-sm">
          <Icon name="grid" size={14} />
          Browse {tools.length} tools
        </Link>
      </header>

      <AnalyticDashboard />

      <p className="mt-6 text-[12.5px] text-ink-muted">
        Live visitor counts expire after two minutes without a heartbeat. Metrics refresh automatically every 30 seconds.
      </p>
    </div>
  );
}
