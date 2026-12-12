import type { Metadata } from "next";
import Link from "next/link";
import { FeedbackForm } from "@/components/engagement";
import { FollowShowcase } from "@/components/follow-showcase";

export const metadata: Metadata = {
  title: "Feedback",
  description: "Report a problem, request a new tool, or tell Driflare what helped. No account required.",
  alternates: { canonical: "/feedback" },
};

export default function FeedbackPage() {
  return (
    <div className="container-page pt-10">
      <header className="max-w-2xl">
        <p className="mono text-[12px] uppercase tracking-[0.14em] text-ink-muted">Feedback</p>
        <h1 className="heading mt-3 text-[32px] leading-tight sm:text-[40px]">Help shape what comes next.</h1>
        <p className="mt-4 text-[16px] leading-relaxed text-ink-soft">
          Every report is read. If a tool gave you the wrong answer, tell us what you entered — that is
          the fastest way to fix it.
        </p>
      </header>
      <div className="mt-10 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <FeedbackForm />
        <aside className="grid content-start gap-4">
          <div className="panel p-5">
            <h2 className="heading text-[16px]">Follow the work</h2>
            <p className="mt-1 text-[13px] text-ink-muted">Fixes and new tools are posted as they ship.</p>
            <div className="mt-3">
              <FollowShowcase compact />
            </div>
          </div>
          <div className="panel p-5">
            <h2 className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Prefer the contact form?</h2>
            <p className="mt-2 text-[13px] leading-relaxed text-ink-muted">
              Private questions go through{" "}
              <Link href="/contact" className="link-underline">contact</Link>. See live usage numbers on the{" "}
              <Link href="/analytic" className="link-underline">analytics</Link> page.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
