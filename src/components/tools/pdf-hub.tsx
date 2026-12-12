"use client";

import { toolsInCategory } from "@/lib/tools";
import { ToolCard } from "@/components/tool-card";

export function PdfHub() {
  const pdfTools = toolsInCategory("documents").filter((tool) => tool.slug !== "pdf");

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {pdfTools.map((tool) => (
        <ToolCard key={tool.slug} tool={tool} compact />
      ))}
    </div>
  );
}
