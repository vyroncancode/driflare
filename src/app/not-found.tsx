import Link from "next/link";
import { CommandSearch } from "@/components/command-search";
import { ToolCard } from "@/components/tool-card";
import { featuredTools } from "@/lib/tools";

export default function NotFound() {
  return (
    <div className="container-page py-20">
      <p className="mono text-[12px] text-ink-muted">404</p>
      <h1 className="heading mt-3 text-[32px] leading-tight sm:text-[40px]">
        That page does not exist.
      </h1>
      <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-ink-soft">
        The link may be old or mistyped. Search for the tool you need, or start from one of the
        most used pages below.
      </p>
      <div className="mt-7 max-w-xl">
        <CommandSearch variant="hero" />
      </div>
      <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {featuredTools.slice(0, 6).map((tool) => (
          <ToolCard key={tool.slug} tool={tool} compact />
        ))}
      </div>
      <p className="mt-10 text-[14px] text-ink-muted">
        Or go back to the{" "}
        <Link href="/" className="link-underline text-ink-soft">
          homepage
        </Link>
        .
      </p>
    </div>
  );
}
