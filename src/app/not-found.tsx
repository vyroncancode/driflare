import Link from "next/link";
import { CommandSearch } from "@/components/command-search";
import { Icon } from "@/components/icons";
import { ToolCard } from "@/components/tool-card";
import { featuredTools } from "@/lib/tools";

export default function NotFound() {
  return (
    <div className="container-page py-12 sm:py-16">
      <section className="panel relative isolate overflow-hidden px-6 py-10 sm:px-10 sm:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-20 -z-10 select-none font-display text-[220px] font-semibold leading-none tracking-[-0.1em] text-brand/[0.045] sm:-right-4 sm:-top-28 sm:text-[340px]"
        >
          404
        </div>
        <div className="max-w-2xl">
          <p className="mono inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] text-ink-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            Page not found
          </p>
          <h1 className="heading mt-5 text-[34px] leading-[1.12] sm:text-[48px]">
            Looks like this page
            <br className="hidden sm:block" /> took a wrong turn.
          </h1>
          <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-ink-soft sm:text-[16px]">
            The address may be outdated, or the page may have moved. Search for a tool or head back
            to a familiar starting point.
          </p>
          <div className="mt-7 max-w-xl">
            <CommandSearch variant="hero" />
          </div>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <Link href="/" className="btn btn-primary">
              <Icon name="arrow-left" size={15} />
              Back to Driflare
            </Link>
            <Link href="/tools" className="btn btn-secondary">
              <Icon name="grid" size={15} />
              Browse all tools
            </Link>
          </div>
        </div>
      </section>

      <section className="mt-10 sm:mt-12">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mono text-[11px] uppercase tracking-[0.12em] text-ink-muted">A good place to start</p>
            <h2 className="heading mt-1.5 text-[21px]">Popular tools</h2>
          </div>
          <Link href="/tools" className="link-underline text-[13px] text-ink-soft">
            View the full directory
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {featuredTools.slice(0, 6).map((tool) => (
            <ToolCard key={tool.slug} tool={tool} compact />
          ))}
        </div>
      </section>
    </div>
  );
}
