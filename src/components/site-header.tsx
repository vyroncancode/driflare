"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CommandSearch } from "./command-search";
import { ThemeToggle } from "./theme-toggle";
import { CategoryGlyph, Icon, socialLinks } from "./icons";
import { categories, toolsInCategory, toolIcon } from "@/lib/tools";
import { toolMap } from "@/lib/tools";

const primaryNav = [
  { href: "/tools", label: "All tools" },
  { href: "/productivity", label: "Productivity" },
  { href: "/developers", label: "Developers" },
  { href: "/education", label: "Education" },
  { href: "/feedback", label: "Feedback" },
  { href: "/blog", label: "Blog" },
  { href: "/about", label: "About" },
];

const featured = ["pdf", "compress-pdf", "qr-generator", "image-resizer", "word-counter", "resume-builder"]
  .map((slug) => toolMap.get(slug))
  .filter(Boolean);

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
    setToolsOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur-md">
      <div className="container-page flex h-14 items-center gap-1.5">
        <Link href="/" className="mr-1.5 flex shrink-0 items-baseline gap-1.5" aria-label="Driflare home">
          <span className="heading text-[19px] font-semibold tracking-[-0.03em]">
            driflare<span className="text-brand">.</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Primary">
          <div
            className="relative"
            onMouseEnter={() => setToolsOpen(true)}
            onMouseLeave={() => setToolsOpen(false)}
          >
            <button
              type="button"
              onClick={() => setToolsOpen((value) => !value)}
              aria-expanded={toolsOpen}
              className="flex items-center gap-1 rounded-md px-2.5 py-1.5 text-[13.5px] text-ink-soft transition hover:bg-surface-2 hover:text-ink"
            >
              Explore
              <Icon name="chevron-down" size={13} className={`transition ${toolsOpen ? "rotate-180" : ""}`} />
            </button>

            {toolsOpen && (
              <div className="absolute left-0 top-full w-[680px] pt-2">
                <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-[0_24px_60px_-24px_rgba(9,11,10,0.35)]">
                  <div className="grid grid-cols-[1.4fr_1fr]">
                    <div className="grid grid-cols-2 gap-1 p-3">
                      {categories.map((category) => (
                        <Link
                          key={category.slug}
                          href={category.path}
                          className="group flex items-start gap-2.5 rounded-lg px-2.5 py-2 transition hover:bg-surface-2"
                        >
                          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-line text-ink-muted group-hover:border-brand group-hover:text-brand">
                            <CategoryGlyph category={category.slug} size={14} />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-[13px] font-medium">{category.name}</span>
                            <span className="mono block text-[11px] text-ink-muted">
                              {toolsInCategory(category.slug).length} tools
                            </span>
                          </span>
                        </Link>
                      ))}
                    </div>
                    <div className="border-l border-line bg-surface-2 p-3">
                      <p className="px-1 text-[11px] font-medium uppercase tracking-[0.08em] text-ink-muted">
                        Most used
                      </p>
                      <ul className="mt-1.5">
                        {featured.map((tool) => (
                          <li key={tool!.slug}>
                            <Link
                              href={`/tool/${tool!.slug}`}
                              className="flex items-center gap-2 rounded-md px-1.5 py-1.5 text-[12.5px] text-ink-soft hover:bg-surface hover:text-brand"
                            >
                              <Icon name={toolIcon(tool!)} size={14} />
                              {tool!.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                      <Link
                        href="/tools"
                        className="mt-2 flex items-center gap-1 rounded-md px-1.5 py-1.5 text-[12.5px] font-medium text-brand hover:underline"
                      >
                        Full directory
                        <Icon name="arrow-right" size={13} />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {primaryNav.map((item) => {
            const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-md px-2.5 py-1.5 text-[13.5px] transition ${
                  active ? "bg-surface-2 font-medium text-ink" : "text-ink-soft hover:bg-surface-2 hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <CommandSearch />
          <div className="hidden items-center gap-0.5 sm:flex">
            {socialLinks().map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Follow Driflare on ${social.label}`}
                title={`Follow ${social.handle} on ${social.label}`}
                className="social-btn"
              >
                <Icon name={social.icon} size={15} />
              </a>
            ))}
          </div>
          <ThemeToggle />
          <Link href="/contact" className="btn btn-primary btn-sm ml-1 hidden sm:inline-flex">
            Contact
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((value) => !value)}
            className="btn btn-ghost btn-sm !px-2 lg:hidden"
            aria-expanded={menuOpen}
            aria-label="Open menu"
          >
            <Icon name={menuOpen ? "close" : "menu"} size={18} />
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-line bg-surface px-5 pb-5 pt-3 lg:hidden">
          <div className="flex flex-wrap gap-1.5">
            {socialLinks().map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-sm"
              >
                <Icon name={social.icon} size={14} />
                Follow {social.handle}
              </a>
            ))}
            <Link href="/contact" className="btn btn-primary btn-sm">
              <Icon name="send" size={14} />
              Contact
            </Link>
          </div>
          <nav className="mt-4 grid gap-0.5" aria-label="Mobile">
            {primaryNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center justify-between rounded-md px-2 py-2.5 text-[14px] text-ink-soft hover:bg-surface-2"
              >
                {item.label}
                <Icon name="chevron-right" size={14} className="text-ink-muted" />
              </Link>
            ))}
          </nav>
          <p className="mt-4 text-[11px] font-medium uppercase tracking-[0.08em] text-ink-muted">Categories</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {categories.map((category) => (
              <Link key={category.slug} href={category.path} className="chip">
                {category.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
