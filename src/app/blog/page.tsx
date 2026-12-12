import Link from "next/link";
import type { Metadata } from "next";
import { posts } from "@/lib/blog";
import { toolMap } from "@/lib/tools";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Practical guides connected to Driflare's tools: compressing PDFs, percentage arithmetic, QR codes that scan, and budgets that last.",
  alternates: { canonical: "/blog" },
};

export default function BlogPage() {
  return (
    <div className="container-page pt-10">
      <header className="max-w-2xl">
        <h1 className="heading text-[30px] leading-tight sm:text-[36px]">Guides and explanations</h1>
        <p className="mt-3 text-[16px] leading-relaxed text-ink-soft">
          Short, practical articles connected to the tools on this site. Each one explains how to do
          something properly rather than repeating the page you just read.
        </p>
      </header>

      <div className="mt-10 grid gap-8">
        {posts.map((post) => {
          const tool = post.tool ? toolMap.get(post.tool) : undefined;
          return (
            <article key={post.slug} className="border-b border-line pb-8 last:border-0">
              <p className="mono text-[12px] text-ink-muted">
                {new Intl.DateTimeFormat("en-GB", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                }).format(new Date(post.date))}{" "}
                · {post.readMinutes} min read
              </p>
              <h2 className="heading mt-2 text-[22px] leading-snug">
                <Link href={`/blog/${post.slug}`} className="hover:text-brand">
                  {post.title}
                </Link>
              </h2>
              <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-ink-soft">{post.excerpt}</p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <Link href={`/blog/${post.slug}`} className="text-[13.5px] text-brand hover:underline">
                  Read the guide →
                </Link>
                {tool && (
                  <Link href={`/tool/${tool.slug}`} className="chip">
                    Open {tool.name}
                  </Link>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
