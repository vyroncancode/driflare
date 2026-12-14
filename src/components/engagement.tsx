"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Field, Notice } from "@/components/ui";
import { Icon } from "@/components/icons";
import { apiGet, apiSend } from "@/lib/api";
import { tools } from "@/lib/tools";

/** Records one anonymous page view per navigation. */
export function ViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname.startsWith("/analytic")) return;
    let active = true;
    const report = async (url: string, body?: unknown) => {
      try {
        const response = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
        keepalive: true,
        });
        if (!response.ok) throw new Error(`${url} returned ${response.status}`);
      } catch (error) {
        console.error("Driflare analytics tracking failed", error);
      }
    };
    const timer = window.setTimeout(() => {
      void report("/api/view", { path: pathname, referrer: document.referrer || null });
    }, 700);
    const heartbeat = window.setInterval(() => {
      if (active && document.visibilityState === "visible") void report("/api/heartbeat");
    }, 30_000);
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") void report("/api/heartbeat");
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      active = false;
      window.clearTimeout(timer);
      window.clearInterval(heartbeat);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [pathname]);

  return null;
}

export function LoveButton({ slug }: { slug: string }) {
  const [loves, setLoves] = useState<number | null>(null);
  const [loved, setLoved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [voteError, setVoteError] = useState<string | null>(null);

  useEffect(() => {
    void apiGet<{ loves: number; loved: boolean }>(`/api/love?slug=${slug}`)
      .then((payload) => {
        setLoves(payload.loves);
        setLoved(payload.loved);
      })
      .catch((cause) => setVoteError(cause instanceof Error ? cause.message : "Could not load usefulness votes."));
  }, [slug]);

  async function toggle() {
    setBusy(true);
    setVoteError(null);
    try {
      const payload = await apiSend<{ loves: number; loved: boolean }>("/api/love", "POST", {
        slug,
        loved: !loved,
      });
      setLoves(payload.loves);
      setLoved(payload.loved);
    } catch (cause) {
      setVoteError(cause instanceof Error ? cause.message : "Could not save your vote.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => void toggle()}
        disabled={busy}
        aria-pressed={loved}
        className={`btn btn-sm ${loved ? "border-brand bg-brand-tint text-brand" : "btn-secondary"}`}
        title={loved ? "Remove your like" : "Tell us this tool is useful"}
      >
        <Icon name="heart" size={14} />
        {loved ? "Loved" : "This is useful"}
        {loves !== null && <span className="mono text-[11.5px] opacity-70">{loves}</span>}
      </button>
      {voteError && <p className="mt-1 text-[12px] text-red-700 dark:text-red-200" role="alert">{voteError}</p>}
    </div>
  );
}

const kinds = [
  { value: "problem", label: "Something is broken" },
  { value: "suggestion", label: "I want a new tool" },
  { value: "praise", label: "This helped me" },
  { value: "other", label: "Something else" },
];

export function FeedbackForm({ compact = false }: { compact?: boolean }) {
  const [kind, setKind] = useState("suggestion");
  const [toolSlug, setToolSlug] = useState("");
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setStatus("sending");
    setError(null);
    try {
      await apiSend("/api/feedback", "POST", { kind, toolSlug: toolSlug || undefined, rating: rating || undefined, message, email: email || undefined });
      setStatus("sent");
      setMessage("");
      setRating(0);
    } catch (cause) {
      setStatus("error");
      setError(cause instanceof Error ? cause.message : "Could not send feedback");
    }
  }

  if (status === "sent") {
    return (
      <div className="panel p-5">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-tint text-brand">
          <Icon name="check" size={20} />
        </span>
        <h2 className="heading mt-3 text-[18px]">Thank you</h2>
        <p className="mt-2 text-[14px] leading-relaxed text-ink-soft">
          Your feedback is in the queue. Problem reports and tool ideas are read first.
        </p>
        <button type="button" className="btn btn-secondary btn-sm mt-4" onClick={() => setStatus("idle")}>
          Send more feedback
        </button>
      </div>
    );
  }

  return (
    <form className={`panel ${compact ? "p-4" : "p-6"}`} onSubmit={submit}>
      <h2 className="heading text-[17px]">Feedback and problem reports</h2>
      <p className="mt-1 text-[13px] text-ink-muted">
        No account needed. Tell us what broke, what felt slow, or what tool you wish existed.
      </p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {kinds.map((item) => (
          <button
            key={item.value}
            type="button"
            className={`chip ${kind === item.value ? "chip-active" : ""}`}
            onClick={() => setKind(item.value)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Field label="Which tool? (optional)">
          <select className="select" value={toolSlug} onChange={(event) => setToolSlug(event.target.value)}>
            <option value="">Not about a specific tool</option>
            {tools.map((tool) => (
              <option key={tool.slug} value={tool.slug}>
                {tool.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Rate the tool (optional)">
          <div className="flex items-center gap-1 pt-1">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setRating(rating === value ? 0 : value)}
                aria-label={`${value} star${value === 1 ? "" : "s"}`}
                className={`rounded p-1 ${value <= rating ? "text-brand" : "text-ink-muted"}`}
              >
                <Icon name="star" size={18} />
              </button>
            ))}
          </div>
        </Field>
      </div>

      <Field label="Your message" className="mt-3">
        <textarea
          className="textarea h-24 font-sans text-[14px]"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="What happened, and what did you expect?"
          required
          minLength={8}
        />
      </Field>

      <Field label="Email (optional, only if you want a reply)" className="mt-3">
        <input className="input" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="john@example.com" />
      </Field>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="submit" className="btn btn-primary" disabled={status === "sending" || message.trim().length < 8}>
          <Icon name={status === "sending" ? "spinner" : "send"} size={15} className={status === "sending" ? "animate-spin" : ""} />
          {status === "sending" ? "Sending…" : "Send feedback"}
        </button>
        <span className="text-[12px] text-ink-muted">Stored anonymously with your session id.</span>
      </div>

      {status === "error" && (
        <div className="mt-3">
          <Notice tone="error">{error}</Notice>
        </div>
      )}
    </form>
  );
}
