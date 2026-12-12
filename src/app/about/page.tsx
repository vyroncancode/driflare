import Link from "next/link";
import type { Metadata } from "next";
import { tools } from "@/lib/tools";
import { FollowShowcase } from "@/components/follow-showcase";

export const metadata: Metadata = {
  title: "About",
  description:
    "Driflare is a digital platform for solving everyday problems: documents, images, calculations, productivity and development. Here is what it is and how it works.",
  alternates: { canonical: "/about" },
};

const principles = [
  {
    title: "Solve problems",
    body: "Every tool starts with a real task: a file that needs to change format, a number that needs to be right, a decision that needs a clear view of the facts.",
  },
  {
    title: "Save time",
    body: "No sign-up walls, no multi-step wizards, no fake progress bars. You should reach the result in one screen.",
  },
  {
    title: "Make technology accessible",
    body: "Tools should work on a phone over a slow connection, with a keyboard, with a screen reader, and without a manual.",
  },
  {
    title: "Build useful products",
    body: "A large collection of half-finished tools is worse than a small collection of reliable ones. We ship fewer things and finish them.",
  },
];

const rules = [
  "Nothing is uploaded unless the task genuinely requires it.",
  "No account, email address or payment details for basic tools.",
  "No popups, no interstitials, no advertising inside a task.",
  "No invented statistics, testimonials or review scores.",
  "If a tool cannot do something, the page says so.",
];

export default function AboutPage() {
  return (
    <div className="container-page pt-10">
      <header className="max-w-2xl">
        <h1 className="heading text-[32px] leading-tight sm:text-[42px]">
          Technology should make life easier.
        </h1>
        <p className="mt-5 text-[17px] leading-relaxed text-ink-soft">
          Driflare is a growing collection of online tools for documents, images, calculations,
          productivity and development. It exists because most everyday digital tasks are solved by
          three separate websites, an install and a subscription. They should be one link away.
        </p>
      </header>

      <section className="mt-14 grid gap-6 sm:grid-cols-2">
        {principles.map((principle, index) => (
          <div key={principle.title} className="border-t border-line pt-5">
            <p className="mono text-[12px] text-ink-muted">0{index + 1}</p>
            <h2 className="mt-2 text-[18px] font-medium">{principle.title}</h2>
            <p className="mt-2 max-w-md text-[14px] leading-relaxed text-ink-muted">
              {principle.body}
            </p>
          </div>
        ))}
      </section>

      <section className="mt-16">
        <h2 className="heading text-[22px]">How the tools are built</h2>
        <div className="panel mt-5 divide-y divide-line px-5 py-2">
          {rules.map((rule) => (
            <p key={rule} className="py-3 text-[14.5px] text-ink-soft">
              {rule}
            </p>
          ))}
        </div>
        <p className="mt-4 max-w-2xl text-[14px] leading-relaxed text-ink-muted">
          Document and image tools run entirely in your browser using standard web APIs, so the file
          never leaves your device. The productivity tools store a small amount of data on Driflare&apos;s
          server against an anonymous session so your work survives a page reload — read the{" "}
          <Link href="/privacy" className="link-underline text-ink-soft">
            privacy note
          </Link>{" "}
          for exactly what that means.
        </p>
      </section>

      <section className="mt-16">
        <h2 className="heading text-[22px]">What is here now</h2>
        <p className="mt-3 max-w-2xl text-[15px] text-ink-soft">
          Driflare currently includes {tools.length} tools across seven categories, with more added
          when they solve a problem worth solving. The{" "}
          <Link href="/tools" className="link-underline text-ink-soft">
            directory
          </Link>{" "}
          lists everything.
        </p>
      </section>

      <section className="mt-16 border-t border-line pt-10">
        <h2 className="heading text-[22px]">Follow Driflare</h2>
        <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-ink-soft">
          Driflare grows in public. Follow <span className="mono">@driflare</span> to see each new tool
          as it ships, to vote on what comes next, and to hear when something breaks and is fixed.
          Every follow makes the next release a little more useful — it is how we know which tools to
          keep improving.
        </p>
        <div className="mt-5">
          <FollowShowcase />
        </div>
        <div className="mt-3">
          <Link href="/contact" className="btn btn-secondary btn-sm">
            Or send a message
          </Link>
        </div>
      </section>

      <section className="mt-16 border-t border-line pt-10">
        <p className="mono text-[12px] text-ink-muted">Version 2.0</p>
        <h2 className="heading mt-3 text-[24px]">Built with purpose. Designed for everyone.</h2>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/tools" className="btn btn-primary">
            Browse the tools
          </Link>
          <Link href="/blog" className="btn btn-secondary">
            Read the blog
          </Link>
        </div>
      </section>
    </div>
  );
}
