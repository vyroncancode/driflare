import type { Metadata } from "next";
import { SavedToolsList } from "@/components/saved-tools-list";

export const metadata: Metadata = {
  title: "Saved tools",
  description: "The Driflare tools you marked as useful, saved for this browser.",
  robots: { index: false, follow: true },
};

export default function SavedPage() {
  return (
    <div className="container-page py-10">
      <header className="max-w-2xl">
        <p className="mono text-[12px] uppercase tracking-[0.14em] text-ink-muted">Your collection</p>
        <h1 className="heading mt-2 text-[30px] leading-tight sm:text-[36px]">Saved tools</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
          Tools you marked as useful are collected here and remembered in this browser.
        </p>
      </header>
      <SavedToolsList />
    </div>
  );
}
