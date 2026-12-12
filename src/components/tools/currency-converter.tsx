"use client";

import { useCallback, useEffect, useState } from "react";
import { CopyButton, Field, Notice, Spinner } from "@/components/ui";

type RatesResponse = {
  base: string;
  date: string;
  rates: Record<string, number>;
};

const common = [
  "USD","EUR","GBP","JPY","CHF","CAD","AUD","CNY","INR","BRL","MXN","ZAR","NGN","KES","AED","SAR",
  "TRY","PLN","SEK","NOK","DKK","SGD","HKD","KRW","THB","IDR","PHP","NZD","CZK","HUF","ILS","EGP",
];

export function CurrencyConverter() {
  const [base, setBase] = useState("USD");
  const [target, setTarget] = useState("EUR");
  const [amount, setAmount] = useState("100");
  const [data, setData] = useState<RatesResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);

  const load = useCallback(async (currency: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/rates?base=${currency}`, { cache: "no-store" });
      const payload = (await response.json()) as RatesResponse & { error?: string };
      if (!response.ok || payload.error) {
        throw new Error(payload.error ?? "The rate service is not responding");
      }
      setData({ base: payload.base, date: payload.date, rates: payload.rates });
      setFetchedAt(new Date().toISOString());
    } catch (cause) {
      setData(null);
      setError(cause instanceof Error ? cause.message : "Could not load exchange rates");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load("USD");
  }, [load]);

  const numeric = Number(amount.replace(",", "."));
  const rate = data?.rates?.[target];
  const result = Number.isFinite(numeric) && rate ? numeric * rate : null;

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
      <div className="panel p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Amount">
            <input
              className="input mono"
              inputMode="decimal"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
            />
          </Field>
          <Field label="From">
            <select className="select" value={base} onChange={(event) => setBase(event.target.value)}>
              {common.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
          </Field>
          <Field label="To">
            <select className="select" value={target} onChange={(event) => setTarget(event.target.value)}>
              {(data ? Object.keys(data.rates).sort() : common).map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
          </Field>
          <div className="flex items-end">
            <button type="button" className="btn btn-secondary" onClick={() => void load(base)}>
              Refresh rates
            </button>
          </div>
        </div>

        <div className="mt-5">
          {loading && <Spinner label="Fetching reference rates" />}
          {error && (
            <Notice tone="error" title="Rates unavailable">
              {error} — the converter needs an internet connection to fetch current rates. Try again
              in a moment.
            </Notice>
          )}
        </div>
      </div>

      <div className="panel flex flex-col justify-center gap-4 p-5">
        {result !== null ? (
          <>
            <p className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Converted amount</p>
            <p className="mono text-[36px] leading-none">
              {new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(result)}
              <span className="ml-2 text-[16px] text-ink-muted">{target}</span>
            </p>
            <p className="text-[13.5px] text-ink-soft">
              1 {base} = <span className="mono">{rate}</span> {target}
            </p>
            <div className="flex flex-wrap gap-2">
              <CopyButton value={new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(result)} label="Copy amount" />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setBase(target);
                  setTarget(base);
                }}
              >
                Swap currencies
              </button>
            </div>
            <p className="text-[12.5px] leading-relaxed text-ink-muted">
              Reference rates for {data?.base}, fetched{" "}
              {fetchedAt ? new Date(fetchedAt).toLocaleString() : "recently"}. Card providers and
              banks add their own margin, so treat this as a guide rather than a quote.
            </p>
          </>
        ) : (
          !loading && (
            <p className="text-[13.5px] text-ink-muted">
              Load a rate table to convert an amount.
            </p>
          )
        )}
      </div>
    </div>
  );
}
