"use client";

import { useState } from "react";
import { CopyButton, Field, Notice, Spinner, Stat } from "@/components/ui";
import { Icon } from "@/components/icons";
import { apiSend } from "@/lib/api";

type HeaderResult = {
  url: string;
  status: number;
  statusText: string;
  finalUrl: string;
  responseMs: number;
  headers: [string, string][];
};

export function HttpHeadersTool() {
  const [url, setUrl] = useState("https://driflare.com");
  const [result, setResult] = useState<HeaderResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setBusy(true);
    setError(null);
    try {
      setResult(await apiSend<HeaderResult>("/api/headers", "POST", { url }));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The request failed");
      setResult(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
      <div className="panel p-5">
        <Field label="URL to inspect" hint="Include https:// if you can.">
          <input
            className="input mono"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") void run();
            }}
          />
        </Field>
        <button type="button" className="btn btn-primary mt-4" disabled={busy || !url.trim()} onClick={() => void run()}>
          <Icon name="http" size={15} />
          Fetch headers
        </button>
        {busy && <div className="mt-4"><Spinner label="Requesting" /></div>}
        {error && <div className="mt-4"><Notice tone="error">{error}</Notice></div>}
        <p className="mt-4 text-[12.5px] leading-relaxed text-ink-muted">
          The request is made from Driflare&apos;s server, because browsers hide most response headers
          on cross-origin requests. Only the URL is sent, and nothing is stored.
        </p>
      </div>

      <div className="panel p-5">
        {result ? (
          <>
            <div className="grid grid-cols-3 gap-3">
              <Stat label="Status" value={result.status} sub={result.statusText} />
              <Stat label="Time" value={`${result.responseMs} ms`} />
              <Stat label="Headers" value={result.headers.length} />
            </div>
            {result.finalUrl !== result.url && (
              <p className="mono mt-3 break-all text-[12px] text-ink-muted">Redirected to {result.finalUrl}</p>
            )}
            <ul className="mt-4 max-h-80 divide-y divide-line overflow-y-auto border-y border-line">
              {result.headers.map(([key, value]) => (
                <li key={key} className="flex gap-3 py-2 text-[12.5px]">
                  <span className="mono w-40 shrink-0 break-all text-ink-muted">{key}</span>
                  <span className="mono flex-1 break-all">{value}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3">
              <CopyButton value={result.headers.map(([key, value]) => `${key}: ${value}`).join("\n")} label="Copy headers" />
            </div>
          </>
        ) : (
          <Notice>Fetch a URL to see its response headers, including caching and security headers.</Notice>
        )}
      </div>
    </div>
  );
}

type DnsResult = { domain: string; records: { type: string; values: string[]; error?: string }[] };

export function DnsLookupTool() {
  const [domain, setDomain] = useState("driflare.com");
  const [result, setResult] = useState<DnsResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setBusy(true);
    setError(null);
    try {
      setResult(await apiSend<DnsResult>("/api/dns", "POST", { domain }));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The lookup failed");
      setResult(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1.3fr]">
      <div className="panel p-5">
        <Field label="Domain" hint="For example example.com — no protocol needed.">
          <input
            className="input mono"
            value={domain}
            onChange={(event) => setDomain(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") void run();
            }}
          />
        </Field>
        <button type="button" className="btn btn-primary mt-4" disabled={busy || !domain.trim()} onClick={() => void run()}>
          <Icon name="dns" size={15} />
          Look up records
        </button>
        {busy && <div className="mt-4"><Spinner label="Querying DNS" /></div>}
        {error && <div className="mt-4"><Notice tone="error">{error}</Notice></div>}
        <p className="mt-4 text-[12.5px] leading-relaxed text-ink-muted">
          Resolved by Driflare&apos;s server using the system resolver. Results depend on DNS caching and
          can differ between networks.
        </p>
      </div>

      <div className="panel p-5">
        {result ? (
          <div className="grid gap-4">
            <h2 className="mono text-[13px] text-ink-muted">{result.domain}</h2>
            {result.records.map((record) => (
              <div key={record.type}>
                <h3 className="text-[12px] uppercase tracking-[0.06em] text-ink-muted">{record.type}</h3>
                {record.values.length > 0 ? (
                  <ul className="mono mt-1 space-y-1 text-[12.5px]">
                    {record.values.map((value) => (
                      <li key={value} className="break-all">{value}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 text-[12.5px] text-ink-muted">{record.error ?? "No records returned."}</p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <Notice>Run a lookup to see A, AAAA, MX, TXT, NS and CNAME records.</Notice>
        )}
      </div>
    </div>
  );
}
