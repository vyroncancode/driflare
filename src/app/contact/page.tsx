import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/contact-form";
import { Icon } from "@/components/icons";
import { FollowShowcase } from "@/components/follow-showcase";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Driflare: report a problem with a tool, suggest a new one, ask a privacy question, or say hello. Messages go to .",
  alternates: { canonical: "/contact" },
};

const reasons = [
  "A tool produced the wrong result, and you can tell us what you entered.",
  "Something on the site is broken or hard to use.",
  "You need a tool that does not exist yet.",
  "A privacy or security question about how data is handled.",
];

export default function ContactPage() {
  return (
    <div className="container-page pt-10">
      <header className="max-w-2xl">
        <p className="mono text-[12px] uppercase tracking-[0.14em] text-ink-muted">Contact</p>
        <h1 className="heading mt-3 text-[32px] leading-tight sm:text-[40px]">Tell us what needs fixing.</h1>
        <p className="mt-4 text-[16px] leading-relaxed text-ink-soft">
          Messages are read by the person who builds Driflare. Bug reports and tool suggestions go
          to the top of the list, and every message gets a reply.
        </p>
      </header>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <ContactForm />

        <aside className="grid content-start gap-4">
          <div className="panel p-5">
            <h2 className="text-[13px] font-medium uppercase tracking-[0.06em] text-ink-muted">Direct email</h2>
            <a
              href="mailto:"
              className="mono mt-2 flex items-center gap-2 text-[14px] text-brand hover:underline"
            >
              <Icon name="mail" size={15} />
              
            </a>
            <p className="mt-3 text-[13px] leading-relaxed text-ink-muted">
              Use whichever you prefer. The form stores your message in the Driflare inbox and offers
              a one-click handoff to your email app, so nothing is lost.
            </p>
          </div>

          <div className="panel p-5">
            <h2 className="text-[13px] font-medium uppercase tracking-[0.06em] text-ink-muted">
              Good things to include
            </h2>
            <ul className="mt-3 grid gap-2">
              {reasons.map((reason) => (
                <li key={reason} className="flex gap-2 text-[13.5px] leading-relaxed text-ink-soft">
                  <Icon name="check" size={14} className="mt-1 shrink-0 text-brand" />
                  {reason}
                </li>
              ))}
            </ul>
          </div>

          <div className="panel p-5">
            <h2 className="text-[13px] font-medium uppercase tracking-[0.06em] text-ink-muted">Follow</h2>
            <p className="mt-2 text-[13px] leading-relaxed text-ink-muted">
              Follow along to see fixes land and to vote on the next tools.
            </p>
            <div className="mt-3">
              <FollowShowcase compact />
            </div>
            <p className="mt-3 text-[12.5px] text-ink-muted">
              Questions about data? The{" "}
              <Link href="/privacy" className="link-underline">
                privacy note
              </Link>{" "}
              covers exactly what is stored.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
