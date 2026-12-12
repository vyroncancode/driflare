"use client";

import { useEffect, useMemo, useState } from "react";
import { CopyButton, Field, Notice, Segmented, Stat } from "@/components/ui";
import { Icon } from "@/components/icons";

/* ------------------------------------------------------------ json formatter */

export function JsonFormatter() {
  const [input, setInput] = useState('{"name":"Driflare","version":2,"tools":["pdf","qr"]}');
  const [indent, setIndent] = useState("2");
  const [error, setError] = useState<{ message: string; line?: number; column?: number } | null>(null);
  const [output, setOutput] = useState("");

  useEffect(() => {
    if (!input.trim()) {
      setError(null);
      setOutput("");
      return;
    }
    try {
      const parsed: unknown = JSON.parse(input);
      setError(null);
      setOutput(indent === "0" ? JSON.stringify(parsed) : JSON.stringify(parsed, null, Number(indent)));
    } catch (cause) {
      setOutput("");
      const message = cause instanceof Error ? cause.message : "Invalid JSON";
      const position = /position (\d+)/.exec(message);
      let line: number | undefined;
      let column: number | undefined;
      if (position) {
        const upto = input.slice(0, Number(position[1]));
        line = upto.split("\n").length;
        column = upto.length - upto.lastIndexOf("\n");
      }
      setError({ message, line, column });
    }
  }, [input, indent]);

  const summary = useMemo(() => {
    if (!input.trim() || error) return null;
    try {
      const parsed: unknown = JSON.parse(input);
      let keys = 0;
      let depth = 0;
      const walk = (value: unknown, level: number) => {
        depth = Math.max(depth, level);
        if (Array.isArray(value)) {
          value.forEach((item) => walk(item, level + 1));
          return;
        }
        if (value && typeof value === "object") {
          for (const [, nested] of Object.entries(value)) {
            keys += 1;
            walk(nested, level + 1);
          }
        }
      };
      walk(parsed, 1);
      return { keys, depth, type: Array.isArray(parsed) ? "array" : typeof parsed };
    } catch {
      return null;
    }
  }, [input, error]);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Field label="JSON input">
          <textarea
            className="textarea h-72 text-[13px]"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            spellCheck={false}
          />
        </Field>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Segmented
            ariaLabel="Indentation"
            value={indent}
            onChange={setIndent}
            options={[
              { value: "2", label: "2 spaces" },
              { value: "4", label: "4 spaces" },
              { value: "0", label: "Minified" },
            ]}
          />
          <CopyButton value={output} label="Copy output" />
        </div>
      </div>

      <div className="panel p-5">
        {error ? (
          <Notice tone="error" title="Invalid JSON">
            <p>{error.message}</p>
            {error.line && (
              <p className="mono mt-1 text-[12.5px]">
                line {error.line}, column {error.column}
              </p>
            )}
          </Notice>
        ) : (
          <>
            {summary && (
              <div className="grid grid-cols-3 gap-3">
                <Stat label="Root type" value={summary.type} />
                <Stat label="Keys" value={summary.keys} />
                <Stat label="Max depth" value={summary.depth} />
              </div>
            )}
            <textarea
              className="textarea mt-4 h-56 text-[13px]"
              value={output}
              readOnly
              placeholder="Formatted JSON appears here."
            />
          </>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ base64 */

export function Base64Tool() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [urlSafe, setUrlSafe] = useState(false);
  const [input, setInput] = useState("");

  const output = useMemo(() => {
    if (!input) return "";
    try {
      if (mode === "encode") {
        const bytes = new TextEncoder().encode(input);
        let binary = "";
        bytes.forEach((byte) => {
          binary += String.fromCharCode(byte);
        });
        const encoded = btoa(binary);
        return urlSafe ? encoded.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") : encoded;
      }
      let normalised = input.trim().replace(/\s/g, "");
      if (urlSafe) normalised = normalised.replace(/-/g, "+").replace(/_/g, "/");
      while (normalised.length % 4) normalised += "=";
      const binary = atob(normalised);
      const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
      return new TextDecoder().decode(bytes);
    } catch {
      return "";
    }
  }, [input, mode, urlSafe]);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Segmented
          ariaLabel="Direction"
          value={mode}
          onChange={setMode}
          options={[
            { value: "encode", label: "Encode" },
            { value: "decode", label: "Decode" },
          ]}
        />
        <Field label={mode === "encode" ? "Plain text" : "Base64"} className="mt-4">
          <textarea
            className="textarea h-56 text-[13px]"
            value={input}
            onChange={(event) => setInput(event.target.value)}
          />
        </Field>
        <label className="mt-3 flex items-center gap-2.5 text-[13.5px]">
          <input
            type="checkbox"
            className="h-4 w-4 accent-[#087f5b]"
            checked={urlSafe}
            onChange={(event) => setUrlSafe(event.target.checked)}
          />
          URL-safe alphabet (- and _ instead of + and /)
        </label>
      </div>
      <div className="panel p-5">
        <Field label={mode === "encode" ? "Base64" : "Plain text"}>
          <textarea className="textarea h-56 text-[13px]" value={output} readOnly />
        </Field>
        <div className="mt-3 flex items-center gap-2">
          <CopyButton value={output} />
          {mode === "decode" && !output && input && (
            <Notice tone="warn">This is not valid Base64.</Notice>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- url encoder */

export function UrlEncoder() {
  const [mode, setMode] = useState<"component" | "uri">("component");
  const [direction, setDirection] = useState<"encode" | "decode">("encode");
  const [input, setInput] = useState("https://driflare.com/tool/qr-generator?text=hello world&lang=en");

  const output = useMemo(() => {
    try {
      if (direction === "encode") {
        return mode === "component" ? encodeURIComponent(input) : encodeURI(input);
      }
      return mode === "component" ? decodeURIComponent(input) : decodeURI(input);
    } catch {
      return "";
    }
  }, [input, mode, direction]);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <div className="grid gap-3">
          <Segmented
            ariaLabel="Direction"
            value={direction}
            onChange={setDirection}
            options={[
              { value: "encode", label: "Encode" },
              { value: "decode", label: "Decode" },
            ]}
          />
          <Segmented
            ariaLabel="Mode"
            value={mode}
            onChange={setMode}
            options={[
              { value: "component", label: "Component" },
              { value: "uri", label: "Full URI" },
            ]}
          />
        </div>
        <Field label="Input" className="mt-4">
          <textarea className="textarea h-48 text-[13px]" value={input} onChange={(event) => setInput(event.target.value)} />
        </Field>
        <p className="mt-2 text-[12.5px] text-ink-muted">
          Component mode escapes characters such as &amp;, = and ? so a value can be used inside a query string.
        </p>
      </div>
      <div className="panel p-5">
        <Field label="Result">
          <textarea className="textarea h-48 text-[13px]" value={output} readOnly />
        </Field>
        <div className="mt-3">
          <CopyButton value={output} />
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------- uuid */

export function UuidGenerator() {
  const [count, setCount] = useState(5);
  const [uppercase, setUppercase] = useState(false);
  const [braces, setBraces] = useState(false);
  const [hyphens, setHyphens] = useState(true);
  const [ids, setIds] = useState<string[]>([]);

  function generate() {
    const result = Array.from({ length: count }, () => {
      let id = crypto.randomUUID();
      if (!hyphens) id = id.replace(/-/g, "");
      if (uppercase) id = id.toUpperCase();
      return braces ? `{${id}}` : id;
    });
    setIds(result);
  }

  useEffect(() => {
    generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
      <div className="panel p-5">
        <Field label={`How many — ${count}`}>
          <input
            type="range"
            min={1}
            max={50}
            value={count}
            onChange={(event) => setCount(Number(event.target.value))}
            className="w-full accent-[#087f5b]"
          />
        </Field>
        <div className="mt-4 grid gap-2">
          {[
            ["Include hyphens", hyphens, setHyphens],
            ["Uppercase", uppercase, setUppercase],
            ["Wrap in braces", braces, setBraces],
          ].map(([label, checked, setter]) => (
            <label key={String(label)} className="flex items-center gap-2.5 text-[13.5px]">
              <input
                type="checkbox"
                className="h-4 w-4 accent-[#087f5b]"
                checked={checked as boolean}
                onChange={(event) => (setter as (next: boolean) => void)(event.target.checked)}
              />
              {label as string}
            </label>
          ))}
        </div>
        <button type="button" className="btn btn-primary mt-5" onClick={generate}>
          <Icon name="refresh" size={15} />
          Generate
        </button>
        <p className="mt-3 text-[12.5px] leading-relaxed text-ink-muted">
          Version 4 identifiers from <span className="mono">crypto.randomUUID()</span>, which uses a
          cryptographically secure random source.
        </p>
      </div>

      <div className="panel p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Output</h2>
          {ids.length > 0 && (
            <div className="flex gap-2">
              <CopyButton value={ids.join("\n")} label="Copy list" />
              <CopyButton value={`[${ids.map((id) => `"${id}"`).join(", ")}]`} label="Copy JSON array" />
            </div>
          )}
        </div>
        <ul className="mono mt-3 max-h-72 space-y-1 overflow-y-auto text-[13px]">
          {ids.map((id, index) => (
            <li key={`${id}-${index}`} className="break-all border-b border-line py-1.5 last:border-0">
              {id}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------- hash */

export function HashGenerator() {
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [algorithm, setAlgorithm] = useState<"SHA-1" | "SHA-256" | "SHA-384" | "SHA-512">("SHA-256");
  const [digests, setDigests] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      setBusy(true);
      try {
        const data = file ? new Uint8Array(await file.arrayBuffer()) : new TextEncoder().encode(text);
        const digest = await crypto.subtle.digest(algorithm, data as unknown as ArrayBuffer);
        const hex = [...new Uint8Array(digest)]
          .map((byte) => byte.toString(16).padStart(2, "0"))
          .join("");
        if (!cancelled) setDigests({ [algorithm]: hex });
      } catch {
        if (!cancelled) setDigests({});
      } finally {
        if (!cancelled) setBusy(false);
      }
    }
    void run();
    return () => {
      cancelled = true;
    };
  }, [text, file, algorithm]);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Field label="Text to hash">
          <textarea
            className="textarea h-40 text-[13px]"
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              setFile(null);
            }}
            placeholder="Type or paste text"
          />
        </Field>
        <Field label="Or hash a file" className="mt-4">
          <input
            type="file"
            className="input"
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          />
        </Field>
        <Field label="Algorithm" className="mt-4">
          <Segmented
            ariaLabel="Algorithm"
            value={algorithm}
            onChange={setAlgorithm}
            options={[
              { value: "SHA-1", label: "SHA-1" },
              { value: "SHA-256", label: "SHA-256" },
              { value: "SHA-384", label: "SHA-384" },
              { value: "SHA-512", label: "SHA-512" },
            ]}
          />
        </Field>
        <p className="mt-4 text-[12.5px] leading-relaxed text-ink-muted">
          {file
            ? `Hashing ${file.name} (${(file.size / 1024).toFixed(0)} KB)`
            : "Hashing runs in your browser with the Web Crypto API."}
        </p>
      </div>

      <div className="panel p-5">
        <h2 className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Digest</h2>
        {busy && <p className="mt-3 text-[13px] text-ink-muted">Calculating…</p>}
        {Object.entries(digests).map(([algo, value]) => (
          <div key={algo} className="mt-3">
            <p className="mono text-[12px] text-ink-muted">{algo}</p>
            <p className="mono mt-1 break-all text-[13.5px]">{value}</p>
            <div className="mt-2 flex gap-2">
              <CopyButton value={value} label="Copy lowercase" />
              <CopyButton value={value.toUpperCase()} label="Copy uppercase" />
            </div>
          </div>
        ))}
        {!busy && Object.keys(digests).length === 0 && (
          <p className="mt-3 text-[13.5px] text-ink-muted">Enter text or choose a file.</p>
        )}
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- timestamp */

export function TimestampConverter() {
  const [now, setNow] = useState(() => Date.now());
  const [seconds, setSeconds] = useState(String(Math.floor(Date.now() / 1000)));
  const [dateTime, setDateTime] = useState(() => new Date().toISOString().slice(0, 16));

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const fromSeconds = useMemo(() => {
    const value = Number(seconds);
    if (!Number.isFinite(value)) return null;
    const ms = Math.abs(value) > 1e11 ? value : value * 1000;
    const date = new Date(ms);
    if (Number.isNaN(date.getTime())) return null;
    return date;
  }, [seconds]);

  const fromDate = useMemo(() => {
    const date = new Date(dateTime);
    if (Number.isNaN(date.getTime())) return null;
    return date;
  }, [dateTime]);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <div className="flex items-baseline justify-between">
          <p className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Now</p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setSeconds(String(Math.floor(Date.now() / 1000)))}
          >
            Use current time
          </button>
        </div>
        <p className="mono mt-2 text-[26px]">{Math.floor(now / 1000)}</p>
        <p className="mono text-[13px] text-ink-muted">{new Date(now).toISOString()}</p>

        <Field label="Timestamp (seconds or milliseconds)" className="mt-5">
          <input className="input mono" value={seconds} onChange={(event) => setSeconds(event.target.value)} />
        </Field>
        <Field label="Date and time" className="mt-4">
          <input
            type="datetime-local"
            className="input"
            value={dateTime}
            onChange={(event) => setDateTime(event.target.value)}
          />
        </Field>
      </div>

      <div className="panel p-5">
        <h2 className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">From the timestamp</h2>
        {fromSeconds ? (
          <ul className="mono mt-3 divide-y divide-line border-y border-line text-[13.5px]">
            {[
              ["Local", fromSeconds.toLocaleString()],
              ["UTC", fromSeconds.toUTCString()],
              ["ISO 8601", fromSeconds.toISOString()],
              ["Seconds", String(Math.floor(fromSeconds.getTime() / 1000))],
              ["Milliseconds", String(fromSeconds.getTime())],
            ].map(([label, value]) => (
              <li key={label} className="flex items-center gap-3 py-2">
                <span className="w-24 shrink-0 text-ink-muted">{label}</span>
                <span className="flex-1 break-all">{value}</span>
                <CopyButton value={value} label="" />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-[13.5px] text-ink-muted">Enter a valid timestamp.</p>
        )}

        <h2 className="mt-6 text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">
          From the date
        </h2>
        {fromDate ? (
          <ul className="mono mt-3 divide-y divide-line border-y border-line text-[13.5px]">
            {[
              ["Seconds", String(Math.floor(fromDate.getTime() / 1000))],
              ["Milliseconds", String(fromDate.getTime())],
              ["ISO 8601", fromDate.toISOString()],
            ].map(([label, value]) => (
              <li key={label} className="flex items-center gap-3 py-2">
                <span className="w-24 shrink-0 text-ink-muted">{label}</span>
                <span className="flex-1 break-all">{value}</span>
                <CopyButton value={value} label="" />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-[13.5px] text-ink-muted">Choose a valid date.</p>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------- regex */

export function RegexTester() {
  const [pattern, setPattern] = useState("\\b[A-Z][a-z]+\\b");
  const [flags, setFlags] = useState("g");
  const [text, setText] = useState("Driflare builds tools for people. Linear design, Notion simplicity.");

  const { error, matches, highlighted } = useMemo(() => {
    if (!pattern) return { error: null as string | null, matches: [] as RegExpExecArray[], highlighted: text };
    try {
      const flagsToUse = flags.includes("g") ? flags : `${flags}g`;
      const regex = new RegExp(pattern, flagsToUse);
      const found: RegExpExecArray[] = [];
      let guard = 0;
      let match: RegExpExecArray | null;
      while ((match = regex.exec(text)) !== null && guard < 500) {
        found.push(match);
        if (match.index === regex.lastIndex) regex.lastIndex += 1;
        guard += 1;
      }
      let result = "";
      let cursor = 0;
      for (const item of found) {
        result += text.slice(cursor, item.index);
        result += `<mark>${text.slice(item.index, item.index + item[0].length)}</mark>`;
        cursor = item.index + item[0].length;
      }
      result += text.slice(cursor);
      return { error: null, matches: found, highlighted: result };
    } catch (cause) {
      return {
        error: cause instanceof Error ? cause.message : "Invalid pattern",
        matches: [],
        highlighted: text,
      };
    }
  }, [pattern, flags, text]);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Field label="Pattern">
          <input className="input mono" value={pattern} onChange={(event) => setPattern(event.target.value)} />
        </Field>
        <Field label="Flags" hint="g, i, m, s, u are supported" className="mt-4">
          <input className="input mono" value={flags} onChange={(event) => setFlags(event.target.value)} />
        </Field>
        <Field label="Test text" className="mt-4">
          <textarea
            className="textarea h-48 font-sans text-[14px]"
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
        </Field>
        {error && (
          <div className="mt-3">
            <Notice tone="error">{error}</Notice>
          </div>
        )}
      </div>

      <div className="panel p-5">
        <h2 className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Matches</h2>
        <p className="mono mt-2 text-[13px] text-ink-muted">
          {matches.length} match{matches.length === 1 ? "" : "es"}
        </p>
        <div
          className="mt-3 max-h-40 overflow-y-auto rounded-[var(--radius-panel)] border border-line bg-surface-2 px-3 py-2 text-[14px] leading-relaxed [&_mark]:bg-brand-tint [&_mark]:text-brand-strong"
          dangerouslySetInnerHTML={{ __html: highlighted }}
        />
        {matches.length > 0 && (
          <ul className="mono mt-4 divide-y divide-line border-y border-line text-[13px]">
            {matches.slice(0, 20).map((match, index) => (
              <li key={index} className="py-2">
                <span className="text-ink-muted">#{index + 1}</span> {match[0]}
                {match.length > 1 && (
                  <span className="mt-1 block text-ink-muted">
                    groups: {match.slice(1).map((group) => (group === undefined ? "—" : group)).join(" | ")}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
