"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { categories, quickSuggestions, searchTools, tools, toolIcon } from "@/lib/tools";
import { Icon } from "./icons";

export function CommandSearch({ variant = "header" }: { variant?: "header" | "hero" }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const results = useMemo(() => (query.trim() ? searchTools(query, 30) : []), [query]);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
  }, []);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    setActive(0);
    const id = window.setTimeout(() => inputRef.current?.focus(), 30);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.clearTimeout(id);
      document.body.style.overflow = previous;
    };
  }, [open]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  useEffect(() => {
    const node = listRef.current?.children[active] as HTMLElement | undefined;
    node?.scrollIntoView({ block: "nearest" });
  }, [active]);

  function go(slug: string) {
    close();
    router.push(`/tool/${slug}`);
  }

  function onKeyDown(event: React.KeyboardEvent) {
    const list = query.trim() ? results : quickSuggestions;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((value) => Math.min(value + 1, list.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((value) => Math.max(value - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const target = list[active];
      if (target) go(target.slug);
      else if (query.trim()) router.push(`/tools?q=${encodeURIComponent(query.trim())}`);
    }
  }

  const shown = query.trim() ? results : quickSuggestions;
  const grouped = query.trim()
    ? categories
        .map((category) => ({
          category,
          items: results.filter((tool) => tool.category === category.slug),
        }))
        .filter((group) => group.items.length > 0)
    : [];

  return (
    <>
      {variant === "header" ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group flex h-9 items-center gap-2 rounded-lg border border-line bg-surface-2 px-2.5 text-[13px] text-ink-muted transition hover:border-line-strong hover:bg-surface"
          aria-label="Search all tools"
        >
          <Icon name="search" size={15} />
          <span className="hidden sm:inline">Search</span>
          <span className="mono ml-6 hidden items-center gap-0.5 rounded border border-line bg-surface px-1 py-0.5 text-[10.5px] sm:flex">
            ⌘K
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group flex w-full items-center gap-3 rounded-xl border border-line-strong bg-surface px-4 py-4 text-left shadow-[0_1px_2px_rgba(9,11,10,0.04)] transition hover:border-brand hover:shadow-[0_6px_20px_-12px_rgba(8,127,91,0.4)]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-tint text-brand">
            <Icon name="search" size={16} />
          </span>
          <span className="flex-1 text-[15px] text-ink-muted">What do you want to accomplish?</span>
          <span className="mono hidden items-center gap-1 rounded-md border border-line px-1.5 py-1 text-[11px] text-ink-muted sm:flex">
            <kbd>Ctrl</kbd> <kbd>K</kbd>
          </span>
        </button>
      )}

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-obsidian/45 px-3 pt-[6vh] backdrop-blur-[3px] sm:px-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) close();
          }}
          role="presentation"
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_32px_80px_-24px_rgba(9,11,10,0.4)]"
            role="dialog"
            aria-modal="true"
            aria-label="Search Driflare tools"
            onKeyDown={onKeyDown}
          >
            <div className="flex items-center gap-3 border-b border-line px-4 py-3.5">
              <Icon name="search" size={18} className="shrink-0 text-brand" />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={`Search ${tools.length} tools — pdf, qr, percentage, resume, dns…`}
                className="w-full bg-transparent text-[15px] outline-none placeholder:text-ink-muted"
                aria-label="Search tools"
              />
              {query && (
                <button type="button" onClick={() => setQuery("")} className="mono rounded border border-line px-1.5 py-0.5 text-[10.5px] text-ink-muted hover:border-brand hover:text-brand">
                  clear
                </button>
              )}
              <button type="button" onClick={close} className="btn btn-ghost btn-sm !px-1.5" aria-label="Close search">
                <Icon name="close" size={16} />
              </button>
            </div>

            <div className="max-h-[58vh] overflow-y-auto px-2 py-2">
              {!query.trim() && (
                <p className="px-3 pb-1.5 pt-1 text-[11px] font-medium uppercase tracking-[0.08em] text-ink-muted">
                  Popular right now
                </p>
              )}
              <ul ref={listRef}>
                {shown.map((tool, index) => (
                  <li key={tool.slug}>
                    <button
                      type="button"
                      onMouseEnter={() => setActive(index)}
                      onClick={() => go(tool.slug)}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                        index === active ? "bg-surface-2" : ""
                      }`}
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-ink-soft">
                        <Icon name={toolIcon(tool)} size={17} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[14px] font-medium">{tool.name}</span>
                        <span className="block truncate text-[12.5px] text-ink-muted">{tool.summary}</span>
                      </span>
                      <Icon
                        name="arrow-right"
                        size={15}
                        className={`shrink-0 ${index === active ? "text-brand" : "text-ink-muted/40"}`}
                      />
                    </button>
                  </li>
                ))}
              </ul>

              {query.trim() && results.length === 0 && (
                <div className="px-4 py-8 text-center">
                  <p className="text-[14px] font-medium">No tool matches “{query}”</p>
                  <p className="mt-1 text-[13px] text-ink-muted">
                    Try “pdf”, “image”, “convert”, “percentage”, “json” or{" "}
                    <button
                      type="button"
                      className="text-brand underline"
                      onClick={() => {
                        close();
                        router.push(`/tools?q=${encodeURIComponent(query)}`);
                      }}
                    >
                      search the full directory
                    </button>
                    .
                  </p>
                </div>
              )}

              {grouped.length > 0 && (
                <div className="mt-2 border-t border-line px-3 pb-2 pt-3">
                  <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-ink-muted">
                    Browse by category
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {grouped.map((group) => (
                      <button
                        key={group.category.slug}
                        type="button"
                        onClick={() => {
                          close();
                          router.push(group.category.path);
                        }}
                        className="chip"
                      >
                        {group.category.name}
                        <span className="mono text-[10.5px] text-ink-muted">{group.items.length}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-surface-2 px-4 py-2.5 text-[11.5px] text-ink-muted">
              <span>{tools.length} tools, all free</span>
              <span className="flex items-center gap-2">
                <kbd className="mono rounded border border-line bg-surface px-1">↑↓</kbd>
                navigate
                <kbd className="mono rounded border border-line bg-surface px-1">↵</kbd>
                open
                <kbd className="mono rounded border border-line bg-surface px-1">esc</kbd>
                close
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
