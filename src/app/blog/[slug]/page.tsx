import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPost, posts } from "@/lib/blog";
import { toolMap } from "@/lib/tools";

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return { title: "Article not found" };
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      publishedTime: post.date,
      url: `/blog/${post.slug}`,
    },
  };
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const tool = post.tool ? toolMap.get(post.tool) : undefined;

  return (
    <article className="container-page pt-10">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[12.5px] text-ink-muted">
        <Link href="/blog" className="hover:text-brand">
          Blog
        </Link>
        <span aria-hidden>/</span>
        <span className="text-ink-soft">{post.title}</span>
      </nav>

      <header className="mt-5 max-w-2xl">
        <p className="mono text-[12px] text-ink-muted">
          {new Intl.DateTimeFormat("en-GB", {
            day: "numeric",
            month: "long",
            year: "numeric",
          }).format(new Date(post.date))}{" "}
          · {post.readMinutes} min read
        </p>
        <h1 className="heading mt-3 text-[32px] leading-tight sm:text-[40px]">{post.title}</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-ink-soft">{post.excerpt}</p>
        {tool && (
          <Link href={`/tool/${tool.slug}`} className="btn btn-secondary mt-6">
            Open {tool.name}
          </Link>
        )}
      </header>

      <div className="mt-12 max-w-2xl">
        {post.sections.map((section) => (
          <section key={section.heading} className="mb-10">
            <h2 className="heading text-[20px]">{section.heading}</h2>
            <div className="prose-driflare mt-3 grid gap-4">
              {section.body.map((paragraph) => (
                <p key={paragraph.slice(0, 32)} className="text-[15.5px] leading-[1.75]">
                  {paragraph}
                </p>
              ))}
            </div>
          </section>
        ))}
      </div>

      <aside className="panel-sunken mt-6 max-w-2xl px-5 py-4">
        <p className="text-[13.5px] text-ink-soft">
          More guides are on the{" "}
          <Link href="/blog" className="link-underline">
            blog index
          </Link>
          , and the full list of tools lives in the{" "}
          <Link href="/tools" className="link-underline">
            directory
          </Link>
          .
        </p>
      </aside>
    </article>
  );
}
