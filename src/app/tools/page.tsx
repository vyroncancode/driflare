import type { Metadata } from "next";
import { Suspense } from "react";
import { DirectorySkeleton } from "@/components/skeletons";
import { ToolsDirectory } from "@/components/tools-directory";
import { tools } from "@/lib/tools";

export const metadata: Metadata = {
  title: "All tools",
  description: `The complete Driflare directory: ${tools.length} free online tools for documents, images, calculations, productivity and development. No account required.`,
  alternates: { canonical: "/tools" },
};

export default function ToolsPage() {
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
      <div className="mt-8 pb-6">
        <Suspense fallback={<DirectorySkeleton />}>
          <ToolsDirectory />
        </Suspense>
      </div>
    </div>
  );
}
