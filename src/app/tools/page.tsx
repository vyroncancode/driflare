import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { DirectorySkeleton } from "@/components/skeletons";
import { ToolsDirectory } from "@/components/tools-directory";
import { count, desc, asc } from "drizzle-orm";
import { db } from "@/db";
import { toolLoves } from "@/db/schema";
import { Notice } from "@/components/ui";
import { toolMap, tools, type Tool } from "@/lib/tools";

export const metadata: Metadata = {
  title: "All tools",
  description: `The complete Driflare directory: ${tools.length} free online tools for documents, images, calculations, productivity and development. No account required.`,
  alternates: { canonical: "/tools" },
};

export const dynamic = "force-dynamic";

async function MostUsefulTools() {
  let ranked: { tool: Tool; votes: number }[] = [];
  let unavailable = false;
  try {
    const votes = await db
      .select({ slug: toolLoves.slug, votes: count() })
      .from(toolLoves)
      .groupBy(toolLoves.slug)
      .orderBy(desc(count()), asc(toolLoves.slug));
    ranked = votes
      .map((row) => ({ tool: toolMap.get(row.slug), votes: Number(row.votes) }))
      .filter((row): row is { tool: Tool; votes: number } => Boolean(row.tool))
      .slice(0, 6);
  } catch (error) {
    console.error("Could not load useful tool rankings", error);
    unavailable = true;
  }

  if (unavailable) {
    return <div className="mt-8"><Notice tone="error">Useful tool rankings are temporarily unavailable because the database could not be queried.</Notice></div>;
  }
  return (
    <section className="mt-8 rounded-[var(--radius-panel)] border border-line bg-surface-2 p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h2 className="heading text-[21px]">Most useful tools</h2>
          <p className="mt-1 text-[13.5px] text-ink-muted">Ranked by real “This is useful” votes from visitors.</p>
        </div>
        <span className="mono text-[11.5px] text-ink-muted">Community picks</span>
      </div>
      {ranked.length ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ranked.map(({ tool, votes }) => (
            <Link key={tool.slug} href={`/tool/${tool.slug}`} className="tool-card group">
              <span className="text-[14.5px] font-medium group-hover:text-brand">{tool.name}</span>
              <span className="ml-2 mono text-[11.5px] text-ink-muted">{votes} {votes === 1 ? "vote" : "votes"}</span>
              <p className="mt-2 text-[13px] leading-relaxed text-ink-muted">{tool.summary}</p>
              <p className="mt-2 text-[11.5px] capitalize text-ink-soft">{tool.category}</p>
            </Link>
          ))}
        </div>
      ) : (
        <p className="mt-4 text-[13.5px] text-ink-muted">No usefulness votes yet. Vote on a tool to help others discover it.</p>
      )}
    </section>
  );
}

export default async function ToolsPage() {
  return (
    <div className="container-page pt-10">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[12.5px] text-ink-muted">
        <span className="text-ink-soft">Driflare</span>
        <span aria-hidden>/</span>
        <span>Tools</span>
      </nav>
      <header className="mt-5 max-w-2xl">
        <h1 className="heading text-[30px] leading-tight sm:text-[36px]">Tool directory</h1>
        <p className="mt-3 text-[16px] leading-relaxed text-ink-soft">
          Every tool on Driflare, in one list. Each has its own address you can bookmark and share.
        </p>
      </header>
      <MostUsefulTools />
      <div className="mt-8 pb-6">
        <Suspense fallback={<DirectorySkeleton />}>
          <ToolsDirectory />
        </Suspense>
      </div>
    </div>
  );
}
