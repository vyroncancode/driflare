"use client";

import { useState } from "react";
import { Field, Notice } from "@/components/ui";
import { Icon } from "@/components/icons";
import { apiSend } from "@/lib/api";

type State = {
  status: "idle" | "sending" | "sent" | "error";
  message?: string;
  delivered?: boolean;
  mailto?: string;
  note?: string;
};

const topics = ["General question", "Report a problem with a tool", "Suggest a new tool", "Partnership", "Privacy question"];

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState(topics[0]);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [state, setState] = useState<State>({ status: "idle" });

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setState({ status: "sending" });
    try {
      const result = await apiSend<{ delivered: boolean; note: string; inbox: string }>("/api/contact", "POST", {
        name,
        email,
        topic,
        message,
        website,
      });
      const mailto = `mailto:${result.inbox}?subject=${encodeURIComponent(`[Driflare] ${topic} — ${name}`)}&body=${encodeURIComponent(`${message}\n\n— ${name}\n${email}`)}`;
      setState({ status: "sent", delivered: result.delivered, note: result.note, mailto });
      setMessage("");
    } catch (cause) {
      setState({
        status: "error",
        message: cause instanceof Error ? cause.message : "The message could not be sent. Please try again.",
        mailto: `mailto:?subject=${encodeURIComponent(`[Driflare] ${topic} — ${name}`)}&body=${encodeURIComponent(`${message}\n\n— ${name}\n${email}`)}`,
      });
    }
  }

  if (state.status === "sent") {
    return (
      <div className="panel p-6">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-tint text-brand">
          <Icon name="check" size={22} />
        </span>
        <h2 className="heading mt-4 text-[20px]">Message received</h2>
        <p className="mt-2 text-[14.5px] leading-relaxed text-ink-soft">
          {state.note} It goes straight to <span className="mono"></span>. Replies
          come to the address you gave, usually within two working days.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {state.mailto && (
            <a href={state.mailto} className="btn btn-primary">
              <Icon name="mail" size={15} />
              Also open in my email app
            </a>
          )}
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setState({ status: "idle" });
              setName("");
              setEmail("");
              setTopic(topics[0]);
            }}
          >
            Send another message
          </button>
        </div>
        <p className="mt-4 text-[12.5px] text-ink-muted">
          {state.delivered
            ? "Email delivery is active, so the message was also sent as an email."
            : "Your message is stored in the Driflare inbox. Use the button above to send it from your own email account as well."}
        </p>
      </div>
    );
  }

  return (
    <form className="panel p-6" onSubmit={submit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name">
          <input className="input" value={name} onChange={(event) => setName(event.target.value)} required minLength={2} autoComplete="name" />
        </Field>
        <Field label="Email address">
          <input className="input" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="email" />
        </Field>
      </div>
      <Field label="What is this about?" className="mt-4">
        <select className="select" value={topic} onChange={(event) => setTopic(event.target.value)}>
          {topics.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Message" className="mt-4" hint="At least 10 characters. Please include the tool name if you are reporting a problem.">
        <textarea
          className="textarea h-40 font-sans text-[14.5px]"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          required
          minLength={10}
          maxLength={5000}
        />
      </Field>
      <input
        type="text"
        value={website}
        onChange={(event) => setWebsite(event.target.value)}
        className="hidden"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="submit" className="btn btn-primary" disabled={state.status === "sending"}>
          <Icon name={state.status === "sending" ? "spinner" : "send"} size={15} className={state.status === "sending" ? "animate-spin" : ""} />
          {state.status === "sending" ? "Sending…" : "Send message"}
        </button>
        <span className="text-[12.5px] text-ink-muted">
          Goes to <span className="mono"></span>
        </span>
      </div>
      {state.status === "error" && (
        <div className="mt-4">
          <Notice tone="error" title="Could not send">
            {state.message}{" "}
            {state.mailto && (
              <a href={state.mailto} className="underline">
                Open your email app with this message instead
              </a>
            )}
          </Notice>
        </div>
      )}
    </form>
  );
}
