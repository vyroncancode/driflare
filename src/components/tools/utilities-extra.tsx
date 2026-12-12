"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CopyButton, Field, Notice, Segmented, Stat } from "@/components/ui";
import { Icon } from "@/components/icons";
import { formatNumber } from "@/lib/api";

const money = (value: number, currency = "USD") =>
  new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 2 }).format(
    Number.isFinite(value) ? value : 0,
  );

const num = (value: string) => Number(value.replace(/[^0-9.-]/g, ""));

/* ------------------------------------------------------------------- BMI */

export function BmiCalculator() {
  const [metric, setMetric] = useState(true);
  const [weight, setWeight] = useState("70");
  const [height, setHeight] = useState("175");

  const kg = metric ? num(weight) : num(weight) * 0.45359237;
  const metres = metric ? num(height) / 100 : num(height) * 0.0254;
  const bmi = metres > 0 ? kg / (metres * metres) : NaN;

  const band = !Number.isFinite(bmi)
    ? null
    : bmi < 18.5
      ? { label: "Underweight", tone: "warn" as const, range: "below 18.5" }
      : bmi < 25
        ? { label: "Healthy range", tone: "success" as const, range: "18.5 – 24.9" }
        : bmi < 30
          ? { label: "Overweight", tone: "warn" as const, range: "25 – 29.9" }
          : { label: "Obese", tone: "error" as const, range: "30 and above" };

  const healthyLow = 18.5 * metres * metres;
  const healthyHigh = 24.9 * metres * metres;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Segmented
          ariaLabel="Units"
          value={metric ? "metric" : "imperial"}
          onChange={(value) => setMetric(value === "metric")}
          options={[
            { value: "metric", label: "Metric" },
            { value: "imperial", label: "Imperial" },
          ]}
        />
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label={metric ? "Weight (kg)" : "Weight (lb)"}>
            <input className="input mono" inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} />
          </Field>
          <Field label={metric ? "Height (cm)" : "Height (in)"}>
            <input className="input mono" inputMode="decimal" value={height} onChange={(e) => setHeight(e.target.value)} />
          </Field>
        </div>
        <p className="mt-4 text-[12.5px] leading-relaxed text-ink-muted">
          BMI is a population-level screening measure. It does not distinguish muscle from fat and is
          not a diagnosis.
        </p>
      </div>
      <div className="panel flex flex-col justify-center gap-4 p-5">
        <p className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Body mass index</p>
        <p className="mono text-[42px] leading-none">{Number.isFinite(bmi) ? bmi.toFixed(1) : "—"}</p>
        {band && (
          <>
            <Notice tone={band.tone}>
              <span className="font-medium">{band.label}.</span> The healthy band is {band.range}.
            </Notice>
            <p className="text-[13.5px] text-ink-soft">
              A healthy weight for this height is roughly{" "}
              <span className="mono">
                {metric ? `${healthyLow.toFixed(0)}–${healthyHigh.toFixed(0)} kg` : `${(healthyLow / 0.45359237).toFixed(0)}–${(healthyHigh / 0.45359237).toFixed(0)} lb`}
              </span>
              .
            </p>
          </>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------- tip */

export function TipCalculator() {
  const [bill, setBill] = useState("84.50");
  const [percent, setPercent] = useState(15);
  const [people, setPeople] = useState(2);
  const [round, setRound] = useState(false);

  const amount = num(bill);
  const tip = (amount * percent) / 100;
  const total = round ? Math.round(amount + tip) : amount + tip;
  const perPerson = people > 0 ? total / people : total;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Field label="Bill amount">
          <input className="input mono" inputMode="decimal" value={bill} onChange={(e) => setBill(e.target.value)} />
        </Field>
        <Field label={`Tip — ${percent}%`} className="mt-4">
          <input type="range" min={0} max={30} value={percent} onChange={(e) => setPercent(Number(e.target.value))} className="w-full accent-[#087f5b]" />
        </Field>
        <div className="mt-2 flex flex-wrap gap-2">
          {[10, 12.5, 15, 18, 20, 25].map((value) => (
            <button key={value} type="button" className={`chip ${percent === value ? "chip-active" : ""}`} onClick={() => setPercent(value)}>
              {value}%
            </button>
          ))}
        </div>
        <Field label="Split between" className="mt-4">
          <input className="input mono" inputMode="numeric" value={people} onChange={(e) => setPeople(Math.max(1, num(e.target.value)))} />
        </Field>
        <label className="mt-3 flex items-center gap-2.5 text-[13.5px]">
          <input type="checkbox" className="h-4 w-4 accent-[#087f5b]" checked={round} onChange={(e) => setRound(e.target.checked)} />
          Round the total up to a whole unit
        </label>
      </div>
      <div className="panel flex flex-col justify-center gap-3 p-5">
        <Stat label="Tip" value={money(tip)} />
        <Stat label="Total" value={money(total)} />
        <Stat label={`Each of ${people}`} value={money(perPerson)} sub="including tip" />
        <div className="mt-2">
          <CopyButton value={money(perPerson)} label="Copy per-person amount" />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ loan */

export function LoanCalculator() {
  const [principal, setPrincipal] = useState("250000");
  const [rate, setRate] = useState("5.5");
  const [years, setYears] = useState("25");
  const [showTable, setShowTable] = useState(false);

  const p = num(principal);
  const monthlyRate = num(rate) / 100 / 12;
  const n = Math.max(1, Math.round(num(years) * 12));
  const payment =
    monthlyRate === 0 ? p / n : (p * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -n));
  const totalPaid = payment * n;
  const interest = totalPaid - p;

  const schedule = useMemo(() => {
    if (!showTable) return [];
    let balance = p;
    const rows: { month: number; interest: number; principal: number; balance: number }[] = [];
    for (let month = 1; month <= Math.min(n, 60); month += 1) {
      const interestPart = balance * monthlyRate;
      const principalPart = payment - interestPart;
      balance = Math.max(0, balance - principalPart);
      rows.push({ month, interest: interestPart, principal: principalPart, balance });
    }
    return rows;
  }, [showTable, p, monthlyRate, payment, n]);

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
      <div className="panel p-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Amount">
            <input className="input mono" inputMode="decimal" value={principal} onChange={(e) => setPrincipal(e.target.value)} />
          </Field>
          <Field label="Annual rate %">
            <input className="input mono" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} />
          </Field>
          <Field label="Term (years)">
            <input className="input mono" inputMode="decimal" value={years} onChange={(e) => setYears(e.target.value)} />
          </Field>
        </div>
        <button type="button" className="btn btn-secondary btn-sm mt-4" onClick={() => setShowTable((v) => !v)}>
          {showTable ? "Hide" : "Show"} first 60 months
        </button>
        <div className="mt-4">
          <Notice>
            The estimate assumes a fixed rate and equal monthly payments. Fees, insurance and
            overpayments are not included.
          </Notice>
        </div>
      </div>
      <div className="panel p-5">
        <div className="grid gap-3">
          <Stat label="Monthly payment" value={money(payment)} />
          <Stat label="Total interest" value={money(interest)} />
          <Stat label="Total repaid" value={money(totalPaid)} />
        </div>
        {showTable && (
          <div className="mt-4 max-h-56 overflow-y-auto rounded-[var(--radius-panel)] border border-line">
            <table className="mono w-full text-[12px]">
              <thead className="bg-surface-2 text-left text-[11px] uppercase tracking-[0.04em] text-ink-muted">
                <tr>
                  <th className="px-2 py-1.5">Mo</th>
                  <th className="px-2 py-1.5">Interest</th>
                  <th className="px-2 py-1.5">Principal</th>
                  <th className="px-2 py-1.5">Balance</th>
                </tr>
              </thead>
              <tbody>
                {schedule.map((row) => (
                  <tr key={row.month} className="border-t border-line">
                    <td className="px-2 py-1">{row.month}</td>
                    <td className="px-2 py-1">{money(row.interest)}</td>
                    <td className="px-2 py-1">{money(row.principal)}</td>
                    <td className="px-2 py-1">{money(row.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- discount */

export function DiscountCalculator() {
  const [price, setPrice] = useState("129.99");
  const [discount, setDiscount] = useState("30");
  const [extra, setExtra] = useState("0");

  const original = num(price);
  const afterFirst = original * (1 - num(discount) / 100);
  const final = afterFirst * (1 - num(extra) / 100);
  const saved = original - final;
  const effective = original > 0 ? (saved / original) * 100 : 0;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Original price">
            <input className="input mono" value={price} onChange={(e) => setPrice(e.target.value)} inputMode="decimal" />
          </Field>
          <Field label="Discount %">
            <input className="input mono" value={discount} onChange={(e) => setDiscount(e.target.value)} inputMode="decimal" />
          </Field>
          <Field label="Extra discount %">
            <input className="input mono" value={extra} onChange={(e) => setExtra(e.target.value)} inputMode="decimal" />
          </Field>
        </div>
        <p className="mt-4 text-[12.5px] leading-relaxed text-ink-muted">
          A second discount applies to the already reduced price, which is why two 30% discounts do
          not equal 60%.
        </p>
      </div>
      <div className="panel flex flex-col justify-center gap-3 p-5">
        <Stat label="You pay" value={money(final)} />
        <Stat label="You save" value={money(saved)} />
        <Stat label="Effective discount" value={`${effective.toFixed(1)}%`} />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- random */

export function RandomGenerator() {
  const [mode, setMode] = useState<"number" | "dice" | "coin">("number");
  const [min, setMin] = useState("1");
  const [max, setMax] = useState("100");
  const [count, setCount] = useState(1);
  const [sides, setSides] = useState(6);
  const [result, setResult] = useState<string[]>([]);

  function randomInt(low: number, high: number) {
    const range = high - low + 1;
    const buffer = new Uint32Array(1);
    const limit = Math.floor(0xffffffff / range) * range;
    let value = 0;
    do {
      crypto.getRandomValues(buffer);
      value = buffer[0];
    } while (value >= limit);
    return low + (value % range);
  }

  function roll() {
    if (mode === "number") {
      const low = Math.min(num(min), num(max));
      const high = Math.max(num(min), num(max));
      setResult(Array.from({ length: Math.max(1, Math.min(count, 100)) }, () => String(randomInt(low, high))));
    } else if (mode === "dice") {
      setResult(Array.from({ length: Math.max(1, Math.min(count, 20)) }, () => String(randomInt(1, sides))));
    } else {
      setResult(Array.from({ length: Math.max(1, Math.min(count, 20)) }, () => (randomInt(0, 1) ? "Heads" : "Tails")));
    }
  }

  useEffect(() => {
    roll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Segmented
          ariaLabel="Mode"
          value={mode}
          onChange={setMode}
          options={[
            { value: "number", label: "Numbers" },
            { value: "dice", label: "Dice" },
            { value: "coin", label: "Coin" },
          ]}
        />
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {mode === "number" && (
            <>
              <Field label="Minimum">
                <input className="input mono" value={min} onChange={(e) => setMin(e.target.value)} />
              </Field>
              <Field label="Maximum">
                <input className="input mono" value={max} onChange={(e) => setMax(e.target.value)} />
              </Field>
            </>
          )}
          {mode === "dice" && (
            <Field label="Sides">
              <select className="select" value={sides} onChange={(e) => setSides(Number(e.target.value))}>
                {[4, 6, 8, 10, 12, 20].map((value) => (
                  <option key={value} value={value}>
                    D{value}
                  </option>
                ))}
              </select>
            </Field>
          )}
          <Field label="How many">
            <input className="input mono" value={count} onChange={(e) => setCount(num(e.target.value))} />
          </Field>
        </div>
        <button type="button" className="btn btn-primary mt-4" onClick={roll}>
          <Icon name="refresh" size={15} />
          Generate
        </button>
      </div>
      <div className="panel p-5">
        <p className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Result</p>
        <p className="mono mt-2 text-[28px] leading-tight">{result.join("  ·  ") || "—"}</p>
        <div className="mt-4">
          <CopyButton value={result.join(", ")} label="Copy result" />
        </div>
        <p className="mt-4 text-[12.5px] text-ink-muted">
          Uses rejection sampling over <span className="mono">crypto.getRandomValues</span>, so the
          values are evenly distributed.
        </p>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- stopwatch */

function clock(ms: number) {
  const total = Math.floor(ms / 10);
  const minutes = Math.floor(total / 6000);
  const seconds = Math.floor((total % 6000) / 100);
  const hundredths = total % 100;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${String(hundredths).padStart(2, "0")}`;
}

export function StopwatchTool() {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);
  const startRef = useRef(0);

  useEffect(() => {
    if (!running) return;
    startRef.current = Date.now() - elapsed;
    const timer = window.setInterval(() => setElapsed(Date.now() - startRef.current), 31);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.code === "Space" && event.target === document.body) {
        event.preventDefault();
        setRunning((value) => !value);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel flex flex-col items-center justify-center gap-5 p-8">
        <p className="mono text-[56px] leading-none tabular-nums">{clock(elapsed)}</p>
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" className="btn btn-primary" onClick={() => setRunning((v) => !v)}>
            <Icon name={running ? "pause" : "play"} size={15} />
            {running ? "Pause" : "Start"}
          </button>
          <button type="button" className="btn btn-secondary" disabled={!running} onClick={() => setLaps([elapsed, ...laps])}>
            Lap
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              setRunning(false);
              setElapsed(0);
              setLaps([]);
            }}
          >
            <Icon name="reset" size={15} />
            Reset
          </button>
        </div>
        <p className="mono text-[12px] text-ink-muted">Press space to start or pause</p>
      </div>
      <div className="panel p-5">
        <h2 className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Laps</h2>
        <ul className="mono mt-2 max-h-64 divide-y divide-line overflow-y-auto border-y border-line text-[13.5px]">
          {laps.map((lap, index) => (
            <li key={`${lap}-${index}`} className="flex justify-between py-2">
              <span className="text-ink-muted">{laps.length - index}</span>
              <span>{clock(lap)}</span>
            </li>
          ))}
          {laps.length === 0 && <li className="py-4 text-ink-muted">No laps recorded.</li>}
        </ul>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- countdown */

export function CountdownTool() {
  const [minutes, setMinutes] = useState(10);
  const [remaining, setRemaining] = useState(600);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const endRef = useRef<number | null>(null);

  useEffect(() => {
    if (!running) return;
    endRef.current = Date.now() + remaining * 1000;
    const timer = window.setInterval(() => {
      const left = Math.max(0, Math.round((endRef.current! - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) {
        setRunning(false);
        setDone(true);
        try {
          const context = new AudioContext();
          const oscillator = context.createOscillator();
          oscillator.connect(context.destination);
          oscillator.frequency.value = 740;
          oscillator.start();
          oscillator.stop(context.currentTime + 0.6);
        } catch {
          /* audio unavailable */
        }
      }
    }, 500);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel flex flex-col items-center justify-center gap-4 p-8">
        <p className="mono text-[56px] leading-none tabular-nums">
          {String(Math.floor(remaining / 60)).padStart(2, "0")}:{String(remaining % 60).padStart(2, "0")}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" className="btn btn-primary" onClick={() => { setDone(false); setRunning((v) => !v); }}>
            <Icon name={running ? "pause" : "play"} size={15} />
            {running ? "Pause" : "Start"}
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => { setRunning(false); setRemaining(minutes * 60); setDone(false); }}>
            <Icon name="reset" size={15} />
            Reset
          </button>
        </div>
        {done && <Notice tone="success">Time is up.</Notice>}
      </div>
      <div className="panel p-5">
        <Field label={`Timer length — ${minutes} minutes`}>
          <input
            type="range"
            min={1}
            max={90}
            value={minutes}
            onChange={(event) => {
              const value = Number(event.target.value);
              setMinutes(value);
              setRemaining(value * 60);
              setRunning(false);
              setDone(false);
            }}
            className="w-full accent-[#087f5b]"
          />
        </Field>
        <div className="mt-3 flex flex-wrap gap-2">
          {[1, 3, 5, 10, 15, 25, 45].map((value) => (
            <button
              key={value}
              type="button"
              className="chip"
              onClick={() => {
                setMinutes(value);
                setRemaining(value * 60);
                setRunning(false);
                setDone(false);
              }}
            >
              {value} min
            </button>
          ))}
        </div>
        <p className="mt-4 text-[12.5px] text-ink-muted">
          The countdown uses a timestamp, so it stays correct when the tab is in the background.
        </p>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------- tax */

export function TaxCalculator() {
  const [amount, setAmount] = useState("100");
  const [rate, setRate] = useState("20");
  const [mode, setMode] = useState<"add" | "remove">("add");

  const value = num(amount);
  const inclusive = mode === "remove" ? value / (1 + num(rate) / 100) : value;
  const tax = mode === "remove" ? value - inclusive : (value * num(rate)) / 100;
  const total = mode === "remove" ? value : value + tax;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Segmented
          ariaLabel="Mode"
          value={mode}
          onChange={setMode}
          options={[
            { value: "add", label: "Add tax" },
            { value: "remove", label: "Remove tax" },
          ]}
        />
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label={mode === "add" ? "Net amount" : "Gross amount"}>
            <input className="input mono" value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" />
          </Field>
          <Field label="Tax rate %">
            <input className="input mono" value={rate} onChange={(e) => setRate(e.target.value)} inputMode="decimal" />
          </Field>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {[5, 7.5, 15, 20, 21].map((value) => (
            <button key={value} type="button" className="chip" onClick={() => setRate(String(value))}>
              {value}%
            </button>
          ))}
        </div>
      </div>
      <div className="panel flex flex-col justify-center gap-3 p-5">
        <Stat label="Net" value={money(inclusive)} />
        <Stat label="Tax" value={money(tax)} />
        <Stat label="Gross" value={money(total)} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------- fuel cost */

export function FuelCostCalculator() {
  const [distance, setDistance] = useState("320");
  const [economy, setEconomy] = useState("6.5");
  const [price, setPrice] = useState("1.75");
  const [unit, setUnit] = useState<"litre" | "gallon">("litre");

  const litres = (num(distance) / 100) * num(economy);
  const fuel = unit === "gallon" ? litres / 3.785411784 : litres;
  const cost = fuel * num(price);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Field label="Distance (km)">
          <input className="input mono" value={distance} onChange={(e) => setDistance(e.target.value)} inputMode="decimal" />
        </Field>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Consumption (L/100 km)">
            <input className="input mono" value={economy} onChange={(e) => setEconomy(e.target.value)} inputMode="decimal" />
          </Field>
          <Field label="Fuel price per unit">
            <input className="input mono" value={price} onChange={(e) => setPrice(e.target.value)} inputMode="decimal" />
          </Field>
        </div>
        <Field label="Price per" className="mt-4">
          <Segmented
            ariaLabel="Unit"
            value={unit}
            onChange={setUnit}
            options={[
              { value: "litre", label: "Litre" },
              { value: "gallon", label: "Gallon" },
            ]}
          />
        </Field>
      </div>
      <div className="panel flex flex-col justify-center gap-3 p-5">
        <Stat label={`Fuel needed (${unit === "litre" ? "litres" : "gallons"})`} value={fuel.toFixed(2)} />
        <Stat label="Estimated cost" value={money(cost)} />
        <Stat label="Cost per 100 km" value={money((cost / Math.max(1, num(distance))) * 100)} />
        <p className="text-[12.5px] text-ink-muted">
          Real consumption varies with speed, load, weather and tyre pressure.
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------- sleep */

export function SleepCalculator() {
  const [wake, setWake] = useState("07:00");
  const [offset, setOffset] = useState(15);

  const options = useMemo(() => {
    const [hours, minutes] = wake.split(":").map(Number);
    const wakeMinutes = hours * 60 + minutes;
    return [6, 5, 4, 3].map((cycles) => {
      const bedtime = wakeMinutes - cycles * 90 - offset;
      const normalised = ((bedtime % 1440) + 1440) % 1440;
      return {
        cycles,
        time: `${String(Math.floor(normalised / 60)).padStart(2, "0")}:${String(normalised % 60).padStart(2, "0")}`,
        hours: ((cycles * 90) / 60).toFixed(1),
      };
    });
  }, [wake, offset]);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Field label="Wake-up time">
          <input type="time" className="input" value={wake} onChange={(e) => setWake(e.target.value)} />
        </Field>
        <Field label={`Time to fall asleep — ${offset} minutes`} className="mt-4">
          <input type="range" min={0} max={45} value={offset} onChange={(e) => setOffset(Number(e.target.value))} className="w-full accent-[#087f5b]" />
        </Field>
        <p className="mt-4 text-[12.5px] leading-relaxed text-ink-muted">
          Cycles last about 90 minutes. Waking between cycles usually feels easier than waking in
          the middle of one.
        </p>
      </div>
      <div className="panel p-5">
        <h2 className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Go to bed at</h2>
        <ul className="mt-3 divide-y divide-line border-y border-line">
          {options.map((option) => (
            <li key={option.cycles} className="flex items-center justify-between py-2.5">
              <span className="mono text-[17px]">{option.time}</span>
              <span className="text-[13px] text-ink-muted">
                {option.cycles} cycles · {option.hours} h
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ number bases */

const toRoman = (value: number) => {
  if (value <= 0 || value > 3999) return "";
  const table: [number, string][] = [
    [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"],
    [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
  ];
  let rest = Math.floor(value);
  let result = "";
  for (const [amount, symbol] of table) {
    while (rest >= amount) {
      result += symbol;
      rest -= amount;
    }
  }
  return result;
};

export function NumberBaseConverter() {
  const [value, setValue] = useState("255");

  const decimal = useMemo(() => {
    const clean = value.trim().toLowerCase();
    if (!clean) return NaN;
    if (/^[0-9]+$/.test(clean)) return Number(clean);
    if (/^0x[0-9a-f]+$/.test(clean)) return parseInt(clean, 16);
    if (/^0b[01]+$/.test(clean)) return parseInt(clean.slice(2), 2);
    if (/^0o[0-7]+$/.test(clean)) return parseInt(clean.slice(2), 8);
    if (/^[0-9a-f]+$/.test(clean)) return parseInt(clean, 16);
    return NaN;
  }, [value]);

  const rows = Number.isFinite(decimal)
    ? [
        ["Decimal", String(decimal)],
        ["Binary", decimal.toString(2)],
        ["Octal", decimal.toString(8)],
        ["Hexadecimal", decimal.toString(16).toUpperCase()],
        ["Roman", toRoman(decimal) || "out of range (1–3999)"],
      ]
    : [];

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Field label="Value" hint="Accepts 255, 0xFF, 0b11111111, 0o377 or a hex string.">
          <input className="input mono" value={value} onChange={(e) => setValue(e.target.value)} />
        </Field>
        <p className="mt-4 text-[12.5px] text-ink-muted">
          Hex strings without a prefix are treated as base 16 so that FF converts correctly.
        </p>
      </div>
      <div className="panel p-5">
        {rows.length > 0 ? (
          <ul className="divide-y divide-line border-y border-line">
            {rows.map(([label, output]) => (
              <li key={label} className="flex items-center gap-3 py-2.5">
                <span className="w-28 shrink-0 text-[13px] text-ink-muted">{label}</span>
                <span className="mono flex-1 break-all text-[13.5px]">{output}</span>
                <CopyButton value={output} label="" />
              </li>
            ))}
          </ul>
        ) : (
          <Notice tone="warn">Enter a number to convert.</Notice>
        )}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------- number to words */

const ones = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const tens = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

function below1000(value: number): string {
  if (value < 20) return ones[value];
  if (value < 100) {
    const rest = value % 10;
    return `${tens[Math.floor(value / 10)]}${rest ? `-${ones[rest]}` : ""}`;
  }
  const rest = value % 100;
  return `${ones[Math.floor(value / 100)]} hundred${rest ? ` and ${below1000(rest)}` : ""}`;
}

function numberToWords(value: number): string {
  if (value === 0) return "zero";
  if (!Number.isFinite(value)) return "";
  const negative = value < 0;
  let whole = Math.floor(Math.abs(value));
  const decimals = Math.round((Math.abs(value) - whole) * 100);
  const scales: [number, string][] = [
    [1_000_000_000, "billion"],
    [1_000_000, "million"],
    [1_000, "thousand"],
  ];
  const parts: string[] = [];
  for (const [size, name] of scales) {
    if (whole >= size) {
      parts.push(`${below1000(Math.floor(whole / size))} ${name}`);
      whole %= size;
    }
  }
  if (whole > 0) parts.push(below1000(whole));
  let result = `${negative ? "minus " : ""}${parts.join(" ")}`;
  if (decimals > 0) result += ` point ${below1000(decimals)}`;
  return result;
}

export function NumberToWords() {
  const [value, setValue] = useState("1234.56");
  const [currency, setCurrency] = useState("");

  const number = num(value);
  const words = numberToWords(number);
  const currencyWords = currency
    ? `${numberToWords(Math.floor(Math.abs(number)))} ${currency.toLowerCase()}${Math.round((Math.abs(number) % 1) * 100) ? ` and ${numberToWords(Math.round((Math.abs(number) % 1) * 100))} cents` : ""}`
    : "";

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Field label="Number">
          <input className="input mono" value={value} onChange={(e) => setValue(e.target.value)} inputMode="decimal" />
        </Field>
        <Field label="Currency name (optional)" className="mt-4" hint="For invoices, e.g. dollars">
          <input className="input" value={currency} onChange={(e) => setCurrency(e.target.value)} placeholder="dollars" />
        </Field>
      </div>
      <div className="panel flex flex-col justify-center gap-3 p-5">
        <Notice>
          <span className="capitalize">{words || "—"}</span>
        </Notice>
        {currencyWords && <p className="text-[14px] text-ink-soft">{currencyWords} only</p>}
        <div className="flex flex-wrap gap-2">
          <CopyButton value={words} label="Copy words" />
          {currencyWords && <CopyButton value={`${currencyWords} only`} label="Copy currency line" />}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------- aspect ratio */

export function AspectRatioTool() {
  const [width, setWidth] = useState("1920");
  const [height, setHeight] = useState("1080");
  const [targetW, setTargetW] = useState("");

  const ratio = num(height) > 0 ? num(width) / num(height) : NaN;
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const divisor = gcd(Math.round(num(width)), Math.round(num(height))) || 1;
  const newHeight = num(targetW) > 0 && Number.isFinite(ratio) ? num(targetW) / ratio : NaN;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Original width">
            <input className="input mono" value={width} onChange={(e) => setWidth(e.target.value)} inputMode="numeric" />
          </Field>
          <Field label="Original height">
            <input className="input mono" value={height} onChange={(e) => setHeight(e.target.value)} inputMode="numeric" />
          </Field>
          <Field label="New width">
            <input className="input mono" value={targetW} onChange={(e) => setTargetW(e.target.value)} inputMode="numeric" placeholder="1280" />
          </Field>
          <Field label="New height (calculated)">
            <div className="input mono flex items-center bg-surface-2">
              {Number.isFinite(newHeight) ? Math.round(newHeight) : "—"}
            </div>
          </Field>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {["16:9", "4:3", "1:1", "3:2", "9:16"].map((preset) => (
            <button
              key={preset}
              type="button"
              className="chip"
              onClick={() => {
                const [w, h] = preset.split(":").map(Number);
                setWidth(String(w));
                setHeight(String(h));
              }}
            >
              {preset}
            </button>
          ))}
        </div>
      </div>
      <div className="panel flex flex-col justify-center gap-3 p-5">
        <Stat
          label="Aspect ratio"
          value={Number.isFinite(ratio) ? `${Math.round(num(width) / divisor)}:${Math.round(num(height) / divisor)}` : "—"}
          sub={Number.isFinite(ratio) ? `${ratio.toFixed(3)} : 1` : undefined}
        />
        <p className="text-[13.5px] text-ink-soft">
          At {formatNumber(num(width))} × {formatNumber(num(height))} the image is roughly{" "}
          {formatNumber((num(width) * num(height)) / 1_000_000, 2)} megapixels.
        </p>
      </div>
    </div>
  );
}
