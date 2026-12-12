import Link from "next/link";
import type { Metadata } from "next";
import { and, count, gte, sql } from "drizzle-orm";
import { db } from "@/db";
import { toolUsage } from "@/db/schema";
import { CommandSearch } from "@/components/command-search";
import { Icon, socialLinks } from "@/components/icons";
import { ToolCard } from "@/components/tool-card";
import {
  categories,
  featuredTools,
  toolMap,
  tools,
  toolsInCategory,
  type Tool,
} from "@/lib/tools";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Driflare — Useful tools. Real solutions.",
  description:
    "Compress a PDF, resize an image, plan your day, convert a file. Driflare brings practical online tools together, free and without an account.",
  alternates: { canonical: "/" },
};

async function popularTools(): Promise<{ tool: Tool; uses: number }[]> {
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  try {
    const rows = await db
      .select({ slug: toolUsage.slug, uses: count() })
      .from(toolUsage)
      .where(and(gte(toolUsage.createdAt, since)))
      .groupBy(toolUsage.slug)
      .orderBy(sql`count(*) desc`)
      .limit(6);
    return rows
      .filter((row) => toolMap.has(row.slug))
      .map((row) => ({ tool: toolMap.get(row.slug) as Tool, uses: Number(row.uses) }));
  } catch {
    return [];
  }
}

const phases = [
  {
    label: "Phase 1 — Foundation",
    body: "The core set of document, image and calculation tools, plus the search and directory that ties them together.",
  },
  {
    label: "Phase 2 — Expansion",
    body: "Developer utilities, education tools and file conversion, with saved preferences for people who return.",
  },
  {
    label: "Phase 3 — Original products",
    body: "Driflare Workspace, Pocket, Day and Pulse: products people open every day, not just once.",
  },
  {
    label: "Phase 4 — Global expansion",
    body: "More languages, public APIs and a mobile experience where it genuinely helps.",
  },
];

export default async function HomePage() {
  const popular = await popularTools();
  const newArrivals = ["resume-builder", "habit-tracker", "dns-lookup", "image-effects", "periodic-table", "box-shadow-generator", "csv-json-converter", "readability-checker", "tip-calculator"]
    .map((slug) => toolMap.get(slug))
    .filter((tool): tool is Tool => Boolean(tool));
  const signature = ["driflare-workspace", "driflare-pocket", "driflare-day", "website-checker"]
    .map((slug) => toolMap.get(slug))
    .filter((tool): tool is Tool => Boolean(tool));

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-line bg-surface">
        <div className="container-page pb-16 pt-16 sm:pt-24">
          <p className="mono text-[12px] uppercase tracking-[0.14em] text-ink-muted">
            A better way to get things done
          </p>
          <h1 className="heading mt-4 max-w-3xl text-[40px] leading-[1.05] sm:text-[60px]">
            Useful tools. Real solutions.
          </h1>
          <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-ink-soft">
            Everything you need to work smarter, create more and simplify everyday tasks. No
            account, no installation, no waiting.
          </p>
          <div className="mt-8 max-w-2xl">
            <CommandSearch variant="hero" />
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {featuredTools.slice(0, 6).map((tool) => (
              <Link key={tool.slug} href={`/tool/${tool.slug}`} className="chip">
                {tool.name}
              </Link>
            ))}
          </div>
          <dl className="mt-12 grid gap-6 border-t border-line pt-8 sm:grid-cols-3">
            {[
              [`${tools.length}`, "tools that work right now"],
              ["0", "accounts required"],
              ["100%", "files processed on your device"],
            ].map(([value, label]) => (
              <div key={label}>
                <dt className="mono text-[26px]">{value}</dt>
                <dd className="mt-1 text-[13.5px] text-ink-muted">{label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Categories */}
      <section className="container-page py-16">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="heading text-[24px]">Explore tools</h2>
          <Link href="/tools" className="text-[13.5px] text-brand hover:underline">
            Full directory →
          </Link>
        </div>
        <p className="mt-2 max-w-2xl text-[15px] text-ink-soft">
          A collection of tools designed around everyday needs, not around a single product.
        </p>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <Link
              key={category.slug}
              href={category.path}
              className="group rounded-[var(--radius-panel)] border border-line bg-surface p-5 transition hover:border-line-strong hover:shadow-[0_8px_24px_-16px_rgba(9,11,10,0.2)]"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-[16px] font-medium">{category.name}</h3>
                <Icon
                  name="arrow-right"
                  size={17}
                  className="text-ink-muted transition group-hover:translate-x-0.5 group-hover:text-brand"
                />
              </div>
              <p className="mt-2 text-[13.5px] leading-relaxed text-ink-muted">{category.blurb}</p>
              <p className="mono mt-3 text-[12px] text-ink-muted">
                {toolsInCategory(category.slug).length} tools
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured tools */}
      <section className="border-y border-line bg-surface-2 py-16">
        <div className="container-page">
          <h2 className="heading text-[24px]">Start here</h2>
          <p className="mt-2 max-w-2xl text-[15px] text-ink-soft">
            The tools people reach for most often. Each one does one job properly.
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {featuredTools.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} compact />
            ))}
          </div>
        </div>
      </section>

      {/* Signature products */}
      <section className="container-page py-16">
        <h2 className="heading text-[24px]">Driflare products</h2>
        <p className="mt-2 max-w-2xl text-[15px] text-ink-soft">
          Four tools built to be used every day. They work without an account and remember your
          work between visits.
        </p>
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {signature.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      </section>

      {/* Follow */}
      <section className="container-page pb-16">
        <div className="panel flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="heading text-[19px]">Follow Driflare</h2>
            <p className="mt-1 text-[14px] text-ink-muted">
              New tools are announced as they ship. Same handle on both networks.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            {socialLinks().map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="follow-card min-w-56"
                aria-label={`Follow Driflare on ${social.label} (${social.handle})`}
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-obsidian text-white dark:bg-white dark:text-obsidian">
                  <Icon name={social.icon} size={16} />
                </span>
                <span className="flex-1">
                  <span className="block text-[13.5px] font-medium">{social.handle}</span>
                  <span className="block text-[11.5px] text-ink-muted">
                    {social.label} · {social.description}
                  </span>
                </span>
                <Icon name="arrow-up-right" size={15} className="text-ink-muted" />
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Feedback + analytics */}
      <section className="container-page pb-16">
        <div className="grid gap-3 sm:grid-cols-2">
          <Link href="/feedback" className="panel group p-6 transition hover:border-brand">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-tint text-brand">
              <Icon name="bug" size={19} />
            </span>
            <h2 className="heading mt-3 text-[18px]">Report a problem or request a tool</h2>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-muted">
              Tell us what went wrong, or which tool you wish existed. Every report is read.
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-[13px] font-medium text-brand">
              Give feedback <Icon name="arrow-right" size={14} />
            </span>
          </Link>
          <Link href="/analytic" className="panel group p-6 transition hover:border-brand">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-3 text-ink-soft">
              <Icon name="chart" size={19} />
            </span>
            <h2 className="heading mt-3 text-[18px]">See how Driflare is used</h2>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-muted">
              Real page views, unique sessions and the tools people mark as most useful.
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-[13px] font-medium text-brand">
              Open analytics <Icon name="arrow-right" size={14} />
            </span>
          </Link>
        </div>
      </section>

      {/* Real usage */}
      <section className="border-y border-line bg-surface-2 py-14">
        <div className="container-page">
          <h2 className="heading text-[20px]">Most used this week</h2>
          {popular.length > 0 ? (
            <ul className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {popular.map((entry) => (
                <li key={entry.tool.slug}>
                  <Link
                    href={`/tool/${entry.tool.slug}`}
                    className="flex items-center justify-between gap-3 rounded-lg border border-line bg-surface px-4 py-3 text-[14px] hover:border-brand"
                  >
                    <span className="truncate">{entry.tool.name}</span>
                    <span className="mono shrink-0 text-[12px] text-ink-muted">{entry.uses}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 max-w-2xl text-[14px] text-ink-muted">
              This list is built from real usage on Driflare. Nothing to show yet — it fills in as
              people use the tools. We never display invented statistics.
            </p>
          )}
        </div>
      </section>

      {/* Newest */}
      <section className="container-page pb-16">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="heading text-[24px]">Recently added</h2>
          <Link href="/tools" className="text-[13.5px] text-brand hover:underline">
            Browse everything →
          </Link>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {newArrivals.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} compact />
          ))}
        </div>
      </section>

      {/* Roadmap */}
      <section className="container-page py-16">
        <h2 className="heading text-[24px]">How Driflare grows</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {phases.map((phase, index) => (
            <div key={phase.label} className="border-t border-line pt-4">
              <p className="mono text-[12px] text-ink-muted">0{index + 1}</p>
              <h3 className="mt-2 text-[15px] font-medium">{phase.label}</h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-ink-muted">{phase.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Identity */}
      <section className="bg-obsidian py-20 text-white">
        <div className="container-page">
          <p className="mono text-[12px] uppercase tracking-[0.14em] text-white/60">
            Version 2.0
          </p>
          <h2 className="heading mt-4 max-w-2xl text-[32px] leading-tight sm:text-[42px]">
            Technology should make life easier.
          </h2>
          <p className="mt-5 max-w-2xl text-[16px] leading-relaxed text-white/70">
            Driflare is a digital platform built to simplify everyday life through accessible tools,
            practical services and technology that does not need a manual.
          </p>
          <ol className="mt-10 grid gap-6 sm:grid-cols-4">
            {["Solve problems", "Save time", "Make technology accessible", "Build useful products"].map(
              (item, index) => (
                <li key={item} className="border-t border-white/15 pt-4">
                  <p className="mono text-[12px] text-white/50">0{index + 1}</p>
                  <p className="mt-2 text-[15px]">{item}</p>
                </li>
              ),
            )}
          </ol>
          <p className="mono mt-12 text-[12px] text-white/50">
            Built with purpose. Designed for everyone. Driflare.com
          </p>
        </div>
      </section>
    </div>
  );
}
