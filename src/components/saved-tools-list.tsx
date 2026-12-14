"use client";

import { useEffect, useState } from "react";
import { Notice } from "@/components/ui";
import { ToolCard } from "@/components/tool-card";
import { apiGet, apiSend } from "@/lib/api";
import { toolMap } from "@/lib/tools";

export function SavedToolsList() {
  const [slugs, setSlugs] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void apiGet<{ slugs: string[] }>("/api/love")
      .then(({ slugs: saved }) => {
        if (active) {
          setSlugs(saved);
          setError(null);
        }
      })
      .catch(() => {
        if (active) setError("Saved tools could not be loaded. Please try again later.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function remove(slug: string) {
    try {
      await apiSend("/api/love", "POST", { slug, loved: false });
      setSlugs((current) => current.filter((saved) => saved !== slug));
      setError(null);
    } catch {
      setError("That tool could not be removed right now. Please try again.");
    }
  }

  const savedTools = slugs.map((slug) => toolMap.get(slug)).filter((tool) => tool !== undefined);

  if (loading) {
    return <p className="mt-6 text-[14px] text-ink-muted" aria-live="polite">Loading your saved tools…</p>;
  }
  if (error && savedTools.length === 0) {
    return <div className="mt-6"><Notice tone="error">{error}</Notice></div>;
  }
  if (savedTools.length === 0) {
    return (
      <div className="panel-sunken mt-6 p-6 sm:p-8">
        <h2 className="heading text-[18px]">Your shortlist starts here</h2>
        <p className="mt-2 max-w-xl text-[14px] leading-relaxed text-ink-muted">
          Visit any tool and choose <strong className="font-medium text-ink-soft">This is useful</strong>.
          It will be saved here for this browser.
        </p>
      </div>
    );
  }

  return (
    <>
      {error && <div className="mt-4"><Notice tone="error">{error}</Notice></div>}
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {savedTools.map((tool) => (
          <li key={tool.slug} className="relative">
            <ToolCard tool={tool} compact />
            <button
              type="button"
              onClick={() => void remove(tool.slug)}
              className="absolute right-3 top-3 rounded-md border border-line bg-surface px-2 py-1 text-[11px] text-ink-muted transition hover:border-red-300 hover:text-red-700"
              aria-label={`Remove ${tool.name} from saved tools`}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
