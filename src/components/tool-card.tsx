import Link from "next/link";
import type { Tool } from "@/lib/tools";
import { Icon } from "./icons";
import { toolIcon } from "@/lib/tools";

export function ToolCard({ tool, compact = false }: { tool: Tool; compact?: boolean }) {
  return (
    <Link
      href={`/tool/${tool.slug}`}
      className="tool-card group"
    >
      <div className="flex items-center gap-2.5">
        <span className="tool-card-icon flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface-2 text-ink-soft transition">
          <Icon name={toolIcon(tool)} size={18} />
        </span>
        <span className="text-[14.5px] font-medium leading-snug">{tool.name}</span>
        {tool.signature && (
          <span className="mono ml-auto rounded border border-line px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-ink-muted">
            Signature
          </span>
        )}
      </div>
      <p className="mt-3 text-[13.5px] leading-relaxed text-ink-muted">
        {compact ? tool.summary : tool.description}
      </p>
    </Link>
  );
}

export function ToolListRow({ tool }: { tool: Tool }) {
  return (
    <Link
      href={`/tool/${tool.slug}`}
      className="group flex items-start gap-4 border-b border-line py-4 last:border-0 transition hover:bg-surface-2/60"
    >
      <span className="tool-card-icon mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-surface-2 text-ink-soft transition">
        <Icon name={toolIcon(tool)} size={18} />
      </span>
      <span className="min-w-0">
        <span className="block text-[15px] font-medium">{tool.name}</span>
        <span className="mt-0.5 block text-[13.5px] leading-relaxed text-ink-muted">
          {tool.summary}
        </span>
      </span>
    </Link>
  );
}
