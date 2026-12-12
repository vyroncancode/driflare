import Link from "next/link";
import { CategoryGlyph } from "@/components/icons";
import { ToolCard } from "@/components/tool-card";
import { categories, toolsInCategory, type Category } from "@/lib/tools";

export function CategoryView({ category }: { category: Category }) {
  const list = toolsInCategory(category.slug);
  const others = categories.filter((item) => item.slug !== category.slug);

  return (
    <div className="container-page pt-10">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[12.5px] text-ink-muted">
        <Link href="/" className="hover:text-brand">
          Home
        </Link>
        <span aria-hidden>/</span>
        <span className="text-ink-soft">{category.name}</span>
      </nav>

      <header className="mt-5 flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-surface-2 text-ink-soft">
          <CategoryGlyph category={category.slug} size={22} />
        </span>
        <div>
          <h1 className="heading text-[30px] leading-tight sm:text-[36px]">{category.name}</h1>
          <p className="mt-2 max-w-2xl text-[16px] text-ink-soft">{category.blurb}</p>
        </div>
      </header>

      <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((tool) => (
          <ToolCard key={tool.slug} tool={tool} />
        ))}
      </div>

      <section className="mt-16">
        <h2 className="heading text-[19px]">Other parts of Driflare</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((item) => (
            <Link
              key={item.slug}
              href={item.path}
              className="rounded-[var(--radius-panel)] border border-line bg-surface px-4 py-3 text-[14px] hover:border-brand"
            >
              {item.name}
              <span className="mt-1 block text-[12.5px] text-ink-muted">{item.blurb}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
