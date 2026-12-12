"use client";

import { useCallback, useEffect, useState } from "react";
import { Field, Notice, Spinner, Stat } from "@/components/ui";
import { Icon } from "@/components/icons";
import { apiGet, apiSend } from "@/lib/api";

type CheckResult = {
  url: string;
  ok: boolean;
  statusCode: number | null;
  responseMs: number | null;
  error: string | null;
  finalUrl?: string | null;
  checkedAt: string;
};

type HistoryEntry = Pick<CheckResult, "url" | "ok" | "statusCode" | "responseMs" | "checkedAt" | "error">;

export function WebsiteChecker() {
  const [url, setUrl] = useState("https://driflare.com");
  const [result, setResult] = useState<CheckResult | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingHistory, setLoadingHistory] = useState(true);

  const loadHistory = useCallback(async () => {
    try {
      const payload = await apiGet<{ checks: HistoryEntry[] }>("/api/pulse");
      setHistory(payload.checks);
    } catch {
      /* the list is optional */
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  async function check() {
    setBusy(true);
    setError(null);
    try {
      const payload = await apiSend<CheckResult>("/api/pulse", "POST", { url });
      setResult(payload);
      void loadHistory();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The check could not be completed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1.1fr]">
      <div className="panel p-5">
        <Field label="Address to check" hint="Include the protocol, for example https://example.com">
          <input
            className="input mono"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") void check();
            }}
            placeholder="https://example.com"
          />
        </Field>
        <button type="button" className="btn btn-primary mt-4" disabled={busy || !url.trim()} onClick={() => void check()}>
          <Icon name="search" size={15} />
          Run check
        </button>
        {busy && <div className="mt-4"><Spinner label="Requesting the address" /></div>}
        {error && (
          <div className="mt-4">
            <Notice tone="error">{error}</Notice>
          </div>
        )}
        <p className="mt-4 text-[12.5px] leading-relaxed text-ink-muted">
          Driflare&apos;s server makes the request, so this works even for sites that block browser
          cross-origin checks. Only the address, status and timing are stored, together with an
          anonymous session id.
        </p>
      </div>

      <div className="panel p-5">
        {result ? (
          <>
            <div className="flex items-start gap-3">
              <span
                className={`mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                  result.ok
                    ? "border-brand bg-brand-tint text-brand"
                    : "border-red-300 bg-red-50 text-red-700 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-300"
                }`}
              >
                <Icon name={result.ok ? "check" : "close"} size={17} />
              </span>
              <div className="min-w-0">
                <p className="text-[14.5px] font-medium">
                  {result.ok ? "The site responded" : "The site did not respond normally"}
                </p>
                <p className="mono truncate text-[12.5px] text-ink-muted">{result.url}</p>
                {result.error && <p className="mt-1 text-[13px] text-ink-soft">{result.error}</p>}
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Stat label="Status code" value={result.statusCode ?? "—"} />
              <Stat
                label="Response time"
                value={result.responseMs !== null ? `${result.responseMs} ms` : "—"}
              />
            </div>
            <p className="mono mt-3 text-[12px] text-ink-muted">
              Checked {new Date(result.checkedAt).toLocaleString()}
            </p>
          </>
        ) : (
          <Notice>Run a check to see the status code and response time here.</Notice>
        )}

        <h2 className="mt-6 text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">
          Recent checks
        </h2>
        {loadingHistory ? (
          <p className="mt-2 text-[13px] text-ink-muted">Loading…</p>
        ) : history.length === 0 ? (
          <p className="mt-2 text-[13.5px] text-ink-muted">No checks yet for this session.</p>
        ) : (
          <ul className="mt-2 divide-y divide-line border-y border-line">
            {history.map((entry) => (
              <li key={`${entry.url}-${entry.checkedAt}`} className="flex items-center gap-3 py-2">
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${
                    entry.ok ? "bg-brand" : "bg-red-500"
                  }`}
                  aria-hidden
                />
                <span className="mono min-w-0 flex-1 truncate text-[13px]">{entry.url}</span>
                <span className="mono text-[12.5px] text-ink-muted">
                  {entry.statusCode ?? "error"}
                  {entry.responseMs !== null ? ` · ${entry.responseMs} ms` : ""}
                </span>
                <span className="mono hidden text-[12px] text-ink-muted sm:block">
                  {new Date(entry.checkedAt).toLocaleTimeString()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
