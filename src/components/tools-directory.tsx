"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { categories, searchTools, tools, toolsInCategory } from "@/lib/tools";
import { ToolListRow } from "@/components/tool-card";

export function ToolsDirectory() {
  const searchParams = useSearchParams();
  const initial = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(initial);
  const [category, setCategory] = useState<string>("all");

  useEffect(() => {
    setQuery(searchParams.get("q") ?? "");
  }, [searchParams]);

  const results = useMemo(() => {
    let list = tools;
    if (category !== "all") list = toolsInCategory(category as never);
    if (query.trim()) {
      const found = new Set(searchTools(query, 100).map((tool) => tool.slug));
      list = list.filter((tool) => found.has(tool.slug));
    }
    return list;
  }, [query, category]);

  return (
    <div>
      <div className="panel p-5">
        <label className="block">
          <span className="label">Search the directory</span>
          <input
            className="input"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Try “pdf”, “percentage”, “colour”, “json”"
          />
        </label>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            className={`chip ${category === "all" ? "chip-active" : ""}`}
            onClick={() => setCategory("all")}
          >
            All categories
          </button>
          {categories.map((item) => (
            <button
              key={item.slug}
              type="button"
              className={`chip ${category === item.slug ? "chip-active" : ""}`}
              onClick={() => setCategory(item.slug)}
            >
              {item.name}
            </button>
          ))}
        </div>
      </div>

      <p className="mono mt-6 text-[12.5px] text-ink-muted">
        {results.length} tool{results.length === 1 ? "" : "s"}
      </p>

      <div className="mt-4 grid gap-6 lg:grid-cols-2">
        <div className="panel px-5 py-2">
          {results.slice(0, Math.ceil(results.length / 2)).map((tool) => (
            <ToolListRow key={tool.slug} tool={tool} />
          ))}
        </div>
        <div className="panel px-5 py-2">
          {results.slice(Math.ceil(results.length / 2)).map((tool) => (
            <ToolListRow key={tool.slug} tool={tool} />
          ))}
        </div>
      </div>

      {results.length === 0 && (
        <p className="mt-6 text-[14px] text-ink-muted">
          Nothing matched that search. New tools are added as real needs come up.
        </p>
      )}
    </div>
  );
}
