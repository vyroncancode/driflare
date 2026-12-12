import Link from "next/link";
import type { ReactNode } from "react";
import { categoryForTool, relatedTools, type Tool } from "@/lib/tools";
import { ToolCard } from "./tool-card";
import { TrackToolView } from "./track-tool-view";
import { Icon } from "./icons";
import { LoveButton } from "./engagement";

function Faq({ tool }: { tool: Tool }) {
  const items = [
    {
      q: `Is ${tool.name.toLowerCase()} free to use?`,
      a: "Yes. There is no charge, no usage limit and no watermark on the results.",
    },
    {
      q: "Do I need to create an account?",
      a: "No. Every Driflare tool works straight away in your browser without signing in.",
    },
    {
      q: `Where is my data processed?`,
      a: tool.privacy,
    },
  ];
  return (
    <section className="mt-14">
      <h2 className="heading text-[17px]">Questions people ask</h2>
      <div className="mt-4 divide-y divide-line rounded-[var(--radius-panel)] border border-line">
        {items.map((item) => (
          <details key={item.q} className="group px-4 py-3">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[14.5px] font-medium">
              {item.q}
              <Icon
                name="chevron-down"
                size={15}
                className="shrink-0 text-ink-muted transition group-open:rotate-180"
              />
            </summary>
            <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-ink-muted">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function ToolShell({ tool, children }: { tool: Tool; children: ReactNode }) {
  const category = categoryForTool(tool);
  const related = relatedTools(tool, 4);

  return (
    <div className="container-page pt-8 pb-4">
      <TrackToolView slug={tool.slug} />

      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[12.5px] text-ink-muted">
        <Link href="/" className="hover:text-brand">
          Home
        </Link>
        <span aria-hidden>/</span>
        <Link href={category.path} className="hover:text-brand">
          {category.name}
        </Link>
        <span aria-hidden>/</span>
        <span className="text-ink-soft">{tool.name}</span>
      </nav>

      <header className="mt-5 max-w-3xl">
        <h1 className="heading text-[30px] leading-tight sm:text-[36px]">{tool.name}</h1>
        <p className="mt-3 text-[16px] leading-relaxed text-ink-soft">{tool.summary}</p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <LoveButton slug={tool.slug} />
          <Link href={`/contact?tool=${tool.slug}`} className="btn btn-secondary btn-sm">
            <Icon name="bug" size={14} />
            Report a problem
          </Link>
          <Link href="/analytic" className="btn btn-ghost btn-sm">
            <Icon name="chart" size={14} />
            Platform stats
          </Link>
        </div>
      </header>

      <div className="mt-8">{children}</div>

      <div className="mt-14 grid gap-10 lg:grid-cols-[1fr_1fr]">
        <section>
          <h2 className="heading text-[17px]">How to use it</h2>
          <ol className="mt-4 grid gap-3">
            {tool.how.map((step, index) => (
              <li key={step} className="flex gap-3">
                <span className="mono mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-line text-[12px] text-ink-muted">
                  {index + 1}
                </span>
                <span className="text-[14px] leading-relaxed text-ink-soft">{step}</span>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h2 className="heading text-[17px]">Privacy</h2>
          <div className="panel-sunken mt-4 flex gap-3 px-4 py-4">
            <Icon name="shield" size={20} className="mt-0.5 shrink-0 text-brand" />
            <p className="text-[14px] leading-relaxed text-ink-soft">{tool.privacy}</p>
          </div>
          <p className="mt-3 text-[13px] leading-relaxed text-ink-muted">
            Driflare does not run advertising on tool pages and does not require an email address.
            Read the full <Link href="/privacy" className="link-underline text-ink-soft">privacy note</Link>.
          </p>
        </section>
      </div>

      <Faq tool={tool} />

      <section className="mt-14">
        <h2 className="heading text-[17px]">Related tools</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {related.map((item) => (
            <ToolCard key={item.slug} tool={item} compact />
          ))}
        </div>
      </section>
    </div>
  );
}
