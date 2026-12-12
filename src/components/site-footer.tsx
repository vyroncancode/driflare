import Link from "next/link";
import { Icon, socialLinks } from "./icons";
import { FollowShowcase } from "./follow-showcase";
import { categories, toolMap, tools, toolsInCategory } from "@/lib/tools";

const popularSlugs = [
  "compress-pdf", "merge-pdf", "qr-generator", "image-resizer", "word-counter",
  "fraction-calculator", "invoice-generator", "habit-tracker", "dns-lookup", "periodic-table",
];

export function SiteFooter() {
  const popular = popularSlugs.map((slug) => toolMap.get(slug)).filter(Boolean);
  const columns = ["productivity", "developers", "education", "finance"]
    .map((slug) => categories.find((category) => category.slug === slug)!)
    .filter(Boolean);

  return (
    <footer className="mt-24 border-t border-line bg-surface-2">
      <div className="container-page py-12">
        <div className="panel mb-10 p-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="heading text-[17px]">Follow Driflare</h2>
              <p className="mt-1 max-w-xl text-[13.5px] leading-relaxed text-ink-muted">
                New tools, fixes and roadmap decisions are posted as they happen. A follow is the
                fastest way to tell us which tools matter to you.
              </p>
            </div>
            <Link href="/contact" className="btn btn-secondary btn-sm">
              <Icon name="send" size={14} />
              Send feedback
            </Link>
          </div>
          <div className="mt-4">
            <FollowShowcase compact />
          </div>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <Link href="/" className="heading text-[18px] font-semibold">
              driflare<span className="text-brand">.</span>
            </Link>
            <p className="mt-3 max-w-sm text-[13.5px] leading-relaxed text-ink-muted">
              {tools.length} practical tools for documents, images, maths, money, study and everyday
              work. Free, no account required.
            </p>
            <nav className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[13px] text-ink-soft" aria-label="Company">
              <Link href="/about" className="hover:text-brand">About</Link>
              <Link href="/blog" className="hover:text-brand">Blog</Link>
              <Link href="/contact" className="hover:text-brand">Contact</Link>
              <Link href="/privacy" className="hover:text-brand">Privacy</Link>
              <Link href="/analytic" className="hover:text-brand">Analytics</Link>
              <Link href="/tools" className="hover:text-brand">All tools</Link>
              <a href="/sitemap.xml" className="hover:text-brand">Sitemap</a>
            </nav>
          </div>

          {columns.map((category) => (
            <div key={category.slug}>
              <h3 className="text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                {category.name}
              </h3>
              <ul className="mt-3 grid gap-1.5">
                {toolsInCategory(category.slug).slice(0, 6).map((tool) => (
                  <li key={tool.slug}>
                    <Link href={`/tool/${tool.slug}`} className="text-[13px] text-ink-soft hover:text-brand">
                      {tool.name}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href={category.path} className="text-[13px] text-brand hover:underline">
                    View all →
                  </Link>
                </li>
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10">
          <h3 className="text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-muted">Popular tools</h3>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {popular.map((tool) => (
              <Link key={tool!.slug} href={`/tool/${tool!.slug}`} className="chip">
                {tool!.name}
              </Link>
            ))}
            <Link href="/tools" className="chip chip-active">Everything</Link>
          </div>
        </div>

        <div className="divider my-8" />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12.5px] text-ink-muted">Built with purpose. Designed for everyone. · Version 2.0</p>
          <div className="flex items-center gap-3">
            <span className="mono text-[11.5px] text-ink-muted">driflare.com</span>
            <span className="flex items-center gap-1">
              {socialLinks().map((social) => (
                <a key={social.label} href={social.href} target="_blank" rel="noopener noreferrer" className="social-btn" aria-label={`Driflare on ${social.label}`} title={`${social.handle} on ${social.label}`}>
                  <Icon name={social.icon} size={15} />
                </a>
              ))}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
