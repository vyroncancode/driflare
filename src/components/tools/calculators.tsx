"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CopyButton, Field, Segmented, Stat } from "@/components/ui";

/* ---------------------------------------------------------------- percentage */

export function PercentageCalculator() {
  const [mode, setMode] = useState<"of" | "share" | "change" | "adjust">("of");
  const [a, setA] = useState("20");
  const [b, setB] = useState("150");

  const numA = Number(a.replace(",", "."));
  const numB = Number(b.replace(",", "."));
  const valid = Number.isFinite(numA) && Number.isFinite(numB);

  const result = useMemo(() => {
    if (!valid) return null;
    switch (mode) {
      case "of":
        return { value: (numA / 100) * numB, unit: "", working: `${a}% of ${b} = (${a} ÷ 100) × ${b}` };
      case "share":
        return {
          value: numB === 0 ? NaN : (numA / numB) * 100,
          unit: "%",
          working: `${a} is what percent of ${b} = (${a} ÷ ${b}) × 100`,
        };
      case "change":
        return {
          value: numA === 0 ? NaN : ((numB - numA) / Math.abs(numA)) * 100,
          unit: "%",
          working: `Change from ${a} to ${b} = ((${b} − ${a}) ÷ |${a}|) × 100`,
        };
      case "adjust":
        return {
          value: numB * (1 + numA / 100),
          unit: "",
          working: `${b} changed by ${a}% = ${b} × (1 + ${a} ÷ 100)`,
        };
    }
  }, [mode, numA, numB, valid, a, b]);

  const labels: Record<typeof mode, [string, string]> = {
    of: ["Percentage (%)", "Of value"],
    share: ["Part value", "Whole value"],
    change: ["From value", "To value"],
    adjust: ["Percentage (%)", "Starting value"],
  };

  const formatted = result
    ? `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 6 }).format(result.value)}${result.unit}`
    : "—";

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
      <div className="panel p-5">
        <Segmented
          ariaLabel="Calculation type"
          value={mode}
          onChange={setMode}
          options={[
            { value: "of", label: "Percent of a number" },
            { value: "share", label: "What percent" },
            { value: "change", label: "Percent change" },
            { value: "adjust", label: "Add or reduce" },
          ]}
        />
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label={labels[mode][0]}>
            <input className="input" inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} />
          </Field>
          <Field label={labels[mode][1]}>
            <input className="input" inputMode="decimal" value={b} onChange={(e) => setB(e.target.value)} />
          </Field>
        </div>
        <p className="mt-5 text-[13px] leading-relaxed text-ink-muted">
          {mode === "of" && "Example: 20% of 150 is the same as 0.2 × 150."}
          {mode === "share" && "Example: 45 out of 60 is 75%."}
          {mode === "change" && "A negative result means the value went down."}
          {mode === "adjust" && "Use a negative percentage to reduce the value."}
        </p>
      </div>

      <div className="panel flex flex-col justify-center p-5">
        <p className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Result</p>
        <p className="mono mt-2 text-[40px] leading-none">{formatted}</p>
        {result && (
          <p className="mono mt-5 text-[12.5px] text-ink-muted">{result.working}</p>
        )}
        {!valid && <p className="mt-3 text-[13px] text-ink-muted">Enter two numbers to calculate.</p>}
        {result && Number.isFinite(result.value) && (
          <div className="mt-5">
            <CopyButton value={formatted} label="Copy result" />
          </div>
        )}
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------------- age */

function parseDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
}

export function AgeCalculator() {
  const today = new Date();
  const iso = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

  const [birth, setBirth] = useState("1995-06-15");
  const [reference, setReference] = useState(iso(today));

  const born = parseDate(birth);
  const ref = parseDate(reference) ?? today;

  let years = 0;
  let months = 0;
  let days = 0;
  if (born && ref >= born) {
    years = ref.getFullYear() - born.getFullYear();
    months = ref.getMonth() - born.getMonth();
    days = ref.getDate() - born.getDate();
    if (days < 0) {
      months -= 1;
      const previousMonth = new Date(ref.getFullYear(), ref.getMonth(), 0).getDate();
      days += previousMonth;
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }
  }

  const totalDays = born && ref >= born ? Math.floor((ref.getTime() - born.getTime()) / 86400000) : 0;
  const nextBirthday = (() => {
    if (!born) return null;
    const candidate = new Date(ref.getFullYear(), born.getMonth(), born.getDate());
    if (candidate < ref) candidate.setFullYear(candidate.getFullYear() + 1);
    const diff = Math.round((candidate.getTime() - ref.getTime()) / 86400000);
    return { date: candidate, days: diff };
  })();

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
      <div className="panel p-5">
        <Field label="Date of birth">
          <input type="date" className="input" value={birth} onChange={(e) => setBirth(e.target.value)} />
        </Field>
        <Field label="Age at date" hint="Defaults to today" className="mt-4">
          <input
            type="date"
            className="input"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
          />
        </Field>
        <p className="mt-4 text-[13px] leading-relaxed text-ink-muted">
          The calculation counts full calendar years, then remaining months, then remaining days.
        </p>
      </div>

      <div className="panel p-5">
        {born && ref >= born ? (
          <>
            <div className="grid gap-3 sm:grid-cols-3">
              <Stat label="Years" value={years} />
              <Stat label="Months" value={months} />
              <Stat label="Days" value={days} />
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <Stat label="Total days" value={totalDays.toLocaleString()} />
              <Stat label="Total weeks" value={Math.floor(totalDays / 7).toLocaleString()} />
              <Stat
                label="Total hours"
                value={(totalDays * 24).toLocaleString()}
              />
            </div>
            {nextBirthday && (
              <p className="mt-5 text-[14px] text-ink-soft">
                Next birthday:{" "}
                <span className="font-medium">
                  {new Intl.DateTimeFormat("en-GB", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  }).format(nextBirthday.date)}
                </span>{" "}
                — in {nextBirthday.days} {nextBirthday.days === 1 ? "day" : "days"}.
              </p>
            )}
          </>
        ) : (
          <p className="text-[13.5px] text-ink-muted">
            Enter a date of birth that is earlier than the reference date.
          </p>
        )}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- date */

export function DateCalculator() {
  const today = new Date();
  const iso = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

  const [mode, setMode] = useState<"between" | "add">("between");
  const [start, setStart] = useState(iso(today));
  const [end, setEnd] = useState(iso(new Date(today.getTime() + 30 * 86400000)));
  const [amount, setAmount] = useState("14");
  const [unit, setUnit] = useState<"days" | "weeks" | "months" | "years">("days");
  const [direction, setDirection] = useState<"add" | "subtract">("add");

  const startDate = parseDate(start);
  const endDate = parseDate(end);

  const between = useMemo(() => {
    if (!startDate || !endDate) return null;
    const from = startDate < endDate ? startDate : endDate;
    const to = startDate < endDate ? endDate : startDate;
    const total = Math.round((to.getTime() - from.getTime()) / 86400000);
    let weekdays = 0;
    const cursor = new Date(from);
    for (let i = 0; i < total; i += 1) {
      cursor.setDate(cursor.getDate() + 1);
      const day = cursor.getDay();
      if (day !== 0 && day !== 6) weekdays += 1;
    }
    return {
      total,
      weekdays,
      weekends: total - weekdays,
      weeks: Math.floor(total / 7),
      months:
        (to.getFullYear() - from.getFullYear()) * 12 + (to.getMonth() - from.getMonth()),
    };
  }, [startDate, endDate]);

  const shifted = useMemo(() => {
    if (!startDate) return null;
    const value = Number(amount);
    if (!Number.isFinite(value)) return null;
    const result = new Date(startDate);
    const sign = direction === "add" ? 1 : -1;
    if (unit === "days") result.setDate(result.getDate() + sign * value);
    if (unit === "weeks") result.setDate(result.getDate() + sign * value * 7);
    if (unit === "months") result.setMonth(result.getMonth() + sign * value);
    if (unit === "years") result.setFullYear(result.getFullYear() + sign * value);
    return result;
  }, [startDate, amount, unit, direction]);

  const formatter = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1.1fr]">
      <div className="panel p-5">
        <Segmented
          ariaLabel="Mode"
          value={mode}
          onChange={setMode}
          options={[
            { value: "between", label: "Duration between dates" },
            { value: "add", label: "Add or subtract time" },
          ]}
        />
        {mode === "between" ? (
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Start date">
              <input type="date" className="input" value={start} onChange={(e) => setStart(e.target.value)} />
            </Field>
            <Field label="End date">
              <input type="date" className="input" value={end} onChange={(e) => setEnd(e.target.value)} />
            </Field>
          </div>
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Start date">
              <input type="date" className="input" value={start} onChange={(e) => setStart(e.target.value)} />
            </Field>
            <Field label="Operation">
              <select
                className="select"
                value={direction}
                onChange={(event) => setDirection(event.target.value as "add" | "subtract")}
              >
                <option value="add">Add to the date</option>
                <option value="subtract">Subtract from the date</option>
              </select>
            </Field>
            <Field label="Amount">
              <input
                className="input"
                inputMode="numeric"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
              />
            </Field>
            <Field label="Unit">
              <select
                className="select"
                value={unit}
                onChange={(event) => setUnit(event.target.value as typeof unit)}
              >
                <option value="days">Days</option>
                <option value="weeks">Weeks</option>
                <option value="months">Months</option>
                <option value="years">Years</option>
              </select>
            </Field>
          </div>
        )}
      </div>

      <div className="panel p-5">
        {mode === "between" ? (
          between ? (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <Stat label="Total days" value={between.total.toLocaleString()} />
                <Stat label="Weekdays" value={between.weekdays.toLocaleString()} />
                <Stat label="Weekend days" value={between.weekends.toLocaleString()} />
                <Stat label="Whole weeks" value={between.weeks.toLocaleString()} />
              </div>
              <p className="mt-4 text-[13.5px] text-ink-soft">
                {between.months} full month boundaries between the two dates.
              </p>
            </>
          ) : (
            <p className="text-[13.5px] text-ink-muted">Choose two valid dates.</p>
          )
        ) : shifted ? (
          <>
            <p className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Resulting date</p>
            <p className="heading mt-1 text-[24px]">{formatter.format(shifted)}</p>
            <p className="mono mt-3 text-[12.5px] text-ink-muted">{iso(shifted)}</p>
            <div className="mt-4">
              <CopyButton value={iso(shifted)} label="Copy date" />
            </div>
          </>
        ) : (
          <p className="text-[13.5px] text-ink-muted">Enter a date and an amount of time.</p>
        )}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- calculator */

type Token = { type: "num" | "op" | "lparen" | "rparen" | "ident"; value: string };

function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  let index = 0;
  while (index < source.length) {
    const char = source[index];
    if (/\s/.test(char)) {
      index += 1;
      continue;
    }
    if (/[0-9.]/.test(char)) {
      let end = index;
      while (end < source.length && /[0-9.]/.test(source[end])) end += 1;
      tokens.push({ type: "num", value: source.slice(index, end) });
      index = end;
      continue;
    }
    if (/[a-zA-Z]/.test(char)) {
      let end = index;
      while (end < source.length && /[a-zA-Z]/.test(source[end])) end += 1;
      tokens.push({ type: "ident", value: source.slice(index, end).toLowerCase() });
      index = end;
      continue;
    }
    if ("+-*/^%".includes(char)) {
      tokens.push({ type: "op", value: char });
      index += 1;
      continue;
    }
    if (char === "(") {
      tokens.push({ type: "lparen", value: char });
      index += 1;
      continue;
    }
    if (char === ")") {
      tokens.push({ type: "rparen", value: char });
      index += 1;
      continue;
    }
    throw new Error(`Unexpected character “${char}”`);
  }
  return tokens;
}

const functions: Record<string, (value: number) => number> = {
  sqrt: Math.sqrt,
  abs: Math.abs,
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  log: Math.log10,
  ln: Math.log,
  round: Math.round,
  floor: Math.floor,
  ceil: Math.ceil,
};

const constants: Record<string, number> = { pi: Math.PI, e: Math.E };

export function evaluateExpression(source: string): number {
  const tokens = tokenize(source);
  let position = 0;

  const peek = () => tokens[position];

  function parsePrimary(): number {
    const token = peek();
    if (!token) throw new Error("Unexpected end of expression");
    if (token.type === "num") {
      position += 1;
      const value = Number(token.value);
      if (!Number.isFinite(value)) throw new Error(`Invalid number “${token.value}”`);
      return value;
    }
    if (token.type === "lparen") {
      position += 1;
      const value = parseAdditive();
      if (peek()?.type !== "rparen") throw new Error("Missing closing bracket");
      position += 1;
      return value;
    }
    if (token.type === "ident") {
      position += 1;
      if (token.value in constants && peek()?.value !== "(") return constants[token.value];
      const fn = functions[token.value];
      if (!fn) throw new Error(`Unknown name “${token.value}”`);
      if (peek()?.type !== "lparen") throw new Error(`${token.value} needs brackets, e.g. ${token.value}(9)`);
      position += 1;
      const argument = parseAdditive();
      if (peek()?.type !== "rparen") throw new Error("Missing closing bracket");
      position += 1;
      return fn(argument);
    }
    if (token.type === "op" && (token.value === "-" || token.value === "+")) {
      position += 1;
      const value = parseUnary();
      return token.value === "-" ? -value : value;
    }
    throw new Error(`Unexpected “${token.value}”`);
  }

  function parseUnary(): number {
    let value = parsePrimary();
    while (peek()?.type === "op" && peek().value === "%") {
      position += 1;
      value /= 100;
    }
    if (peek()?.type === "op" && peek().value === "^") {
      position += 1;
      return value ** parseUnary();
    }
    return value;
  }

  function parseMultiplicative(): number {
    let value = parseUnary();
    while (peek()?.type === "op" && ["*", "/", "%"].includes(peek().value)) {
      const operator = peek().value;
      position += 1;
      const right = parseUnary();
      if (operator === "*") value *= right;
      if (operator === "/") {
        if (right === 0) throw new Error("Division by zero");
        value /= right;
      }
    }
    return value;
  }

  function parseAdditive(): number {
    let value = parseMultiplicative();
    while (peek()?.type === "op" && ["+", "-"].includes(peek().value)) {
      const operator = peek().value;
      position += 1;
      const right = parseMultiplicative();
      value = operator === "+" ? value + right : value - right;
    }
    return value;
  }

  const result = parseAdditive();
  if (position < tokens.length) throw new Error(`Unexpected “${tokens[position].value}”`);
  if (!Number.isFinite(result)) throw new Error("The result is not a finite number");
  return result;
}

export function Calculator() {
  const [expression, setExpression] = useState("");
  const [result, setResult] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tape, setTape] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function submit(value?: string) {
    const source = (value ?? expression).trim();
    if (!source) return;
    try {
      const evaluated = evaluateExpression(source);
      setResult(evaluated);
      setError(null);
      setTape((current) => [`${source} = ${new Intl.NumberFormat(undefined, { maximumFractionDigits: 12 }).format(evaluated)}`, ...current].slice(0, 30));
    } catch (cause) {
      setResult(null);
      setError(cause instanceof Error ? cause.message : "Could not evaluate this expression");
    }
  }

  const keys = ["7", "8", "9", "/", "4", "5", "6", "*", "1", "2", "3", "-", "0", ".", "(", ")"];

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
      <div className="panel p-5">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          <Field label="Expression" hint="Supported: + − × ÷ brackets, ^(power), % (percent), sqrt(), sin(), cos(), tan(), ln(), log(), round(), pi, e">
            <input
              ref={inputRef}
              className="input mono h-12 text-[17px]"
              value={expression}
              onChange={(event) => setExpression(event.target.value)}
              placeholder="2 * (12 + 8) / 4"
              spellCheck={false}
              autoComplete="off"
            />
          </Field>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button type="submit" className="btn btn-primary">
              Calculate
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setExpression("");
                setResult(null);
                setError(null);
              }}
            >
              Clear
            </button>
            {result !== null && !error && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setExpression(String(result))}
              >
                Use result
              </button>
            )}
          </div>
        </form>

        <div className="mt-5 grid grid-cols-4 gap-2">
          {keys.map((key) => (
            <button
              key={key}
              type="button"
              className="btn btn-secondary mono h-11"
              onClick={() => setExpression((current) => current + key)}
            >
              {key}
            </button>
          ))}
          <button type="button" className="btn btn-secondary mono h-11" onClick={() => setExpression((c) => `${c}^`)}>
            ^
          </button>
          <button type="button" className="btn btn-secondary mono h-11" onClick={() => setExpression((c) => `${c}%`)}>
            %
          </button>
          <button
            type="button"
            className="btn btn-secondary h-11"
            onClick={() => setExpression((current) => current.slice(0, -1))}
          >
            ⌫
          </button>
          <button
            type="button"
            className="btn btn-primary h-11"
            onClick={() => {
              const source = expression.trim();
              if (source) submit(source);
            }}
          >
            =
          </button>
        </div>
      </div>

      <div className="panel p-5">
        <p className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Result</p>
        <p className="mono mt-2 text-[34px] leading-none">
          {error
            ? "—"
            : result !== null
              ? new Intl.NumberFormat(undefined, { maximumFractionDigits: 12 }).format(result)
              : "…"}
        </p>
        {error && <p className="mt-3 text-[13px] text-red-600 dark:text-red-400">{error}</p>}
        <div className="mt-5 flex items-center justify-between">
          <h2 className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Tape</h2>
          {tape.length > 0 && <CopyButton value={tape.reverse().join("\n")} label="Copy tape" />}
        </div>
        <ul className="mono mt-2 max-h-64 space-y-1 overflow-y-auto text-[13px] text-ink-soft">
          {tape.map((line, index) => (
            <li key={`${line}-${index}`}>{line}</li>
          ))}
          {tape.length === 0 && <li className="text-ink-muted">No calculations yet.</li>}
        </ul>
      </div>
    </div>
  );
}
