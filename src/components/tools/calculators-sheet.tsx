"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Notice, Segmented, Stat } from "@/components/ui";
import { Icon } from "@/components/icons";

type Row = { id: string; n: string; d: string; op: "+" | "-" | "×" | "÷" };

const uid = () => Math.random().toString(36).slice(2, 9);

function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
}

function simplify(n: number, d: number) {
  if (d === 0) return { n: 0, d: 1, valid: false };
  const sign = d < 0 ? -1 : 1;
  const divisor = gcd(n, d);
  return { n: (sign * n) / divisor, d: Math.abs(d) / divisor, valid: true };
}

function formatFraction(value: number, denominator: number) {
  return denominator === 1 ? `${value}` : `${value}/${denominator}`;
}

export function FractionSheet() {
  const [rows, setRows] = useState<Row[]>([
    { id: uid(), n: "1", d: "2", op: "+" },
    { id: uid(), n: "1", d: "3", op: "+" },
    { id: uid(), n: "1", d: "6", op: "+" },
  ]);
  const [showWorking, setShowWorking] = useState(true);
  const [result, setResult] = useState<{ text: string; decimal: number; steps: string[] } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const columns = rows.length;

  function update(id: string, changes: Partial<Row>) {
    setRows(rows.map((row) => (row.id === id ? { ...row, ...changes } : row)));
  }

  function addRow() {
    setRows([...rows, { id: uid(), n: "", d: "", op: "+" }]);
  }

  function calculate() {
    const steps: string[] = [];
    let numerator = Number(rows[0]?.n);
    let denominator = Number(rows[0]?.d);
    if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator === 0) {
      setError("Fill in a numerator and a non-zero denominator for the first fraction.");
      setResult(null);
      return;
    }
    steps.push(`Start with ${numerator}/${denominator}`);
    for (let index = 1; index < rows.length; index += 1) {
      const row = rows[index];
      const nextN = Number(row.n);
      const nextD = Number(row.d);
      if (!Number.isFinite(nextN) || !Number.isFinite(nextD) || nextD === 0) {
        setError(`Fraction ${index + 1} needs a numerator and a non-zero denominator.`);
        setResult(null);
        return;
      }
      if (row.op === "+") {
        numerator = numerator * nextD + nextN * denominator;
        denominator = denominator * nextD;
        steps.push(`${row.op} ${nextN}/${nextD} → (${numerator - nextN * denominator})/${denominator} before simplifying`);
      } else if (row.op === "-") {
        numerator = numerator * nextD - nextN * denominator;
        denominator = denominator * nextD;
      } else if (row.op === "×") {
        numerator = numerator * nextN;
        denominator = denominator * nextD;
      } else {
        numerator = numerator * nextD;
        denominator = denominator * nextN;
      }
      if (denominator === 0) {
        setError("Division by zero: one of the fractions has a numerator of zero in a division.");
        setResult(null);
        return;
      }
    }
    const simple = simplify(numerator, denominator);
    const text = formatFraction(simple.n, simple.d);
    steps.push(`Raw result ${numerator}/${denominator}`);
    steps.push(`Divided both parts by ${gcd(numerator, denominator)} → ${text}`);
    setError(null);
    setResult({ text, decimal: simple.n / simple.d, steps });
  }

  const preview = useMemo(
    () => rows.map((row) => `${row.op === "+" && rows.indexOf(row) === 0 ? "" : row.op} ${row.n || "?"}/${row.d || "?"}`).join(" "),
    [rows],
  );

  return (
    <div className="grid gap-5">
      <div className="panel overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface-2 px-4 py-3">
          <div>
            <h2 className="text-[13.5px] font-medium">Fraction worksheet</h2>
            <p className="mono text-[12px] text-ink-muted">{columns} columns · one fraction per column</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-secondary btn-sm" onClick={addRow}>
              <Icon name="plus" size={14} />
              Add column
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setRows([{ id: uid(), n: "", d: "", op: "+" }])}
            >
              Clear sheet
            </button>
          </div>
        </div>

        <div className="overflow-x-auto p-4">
          <div className="flex min-w-max items-start gap-3">
            {rows.map((row, index) => (
              <div key={row.id} className="w-[104px] shrink-0">
                <button
                  type="button"
                  className="mb-1.5 w-full rounded-md border border-line bg-surface-2 py-1 text-center text-[12.5px] text-ink-soft hover:border-brand hover:text-brand"
                  onClick={() => {
                    const ops: Row["op"][] = ["+", "-", "×", "÷"];
                    update(row.id, { op: ops[(ops.indexOf(row.op) + 1) % ops.length] });
                  }}
                  aria-label={`Change operation for fraction ${index + 1}`}
                >
                  {index === 0 ? "start" : row.op}
                </button>
                <label className="block">
                  <span className="label !mb-1 !text-[11px]">Numerator</span>
                  <input
                    className="input mono text-center"
                    value={row.n}
                    inputMode="numeric"
                    onChange={(event) => update(row.id, { n: event.target.value })}
                    aria-label={`Numerator ${index + 1}`}
                  />
                </label>
                <div className="my-1.5 h-px bg-ink-muted/50" />
                <label className="block">
                  <span className="label !mb-1 !text-[11px]">Denominator</span>
                  <input
                    className="input mono text-center"
                    value={row.d}
                    inputMode="numeric"
                    onChange={(event) => update(row.id, { d: event.target.value })}
                    aria-label={`Denominator ${index + 1}`}
                  />
                </label>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm mt-2 w-full !px-1 text-[11.5px]"
                  onClick={() => setRows(rows.filter((entry) => entry.id !== row.id))}
                  disabled={rows.length === 1}
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={addRow}
              className="mt-7 flex h-24 w-16 shrink-0 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-line-strong text-[11.5px] text-ink-muted hover:border-brand hover:text-brand"
            >
              <Icon name="plus" size={16} />
              Add
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-line bg-surface-2 px-4 py-3">
          <button type="button" className="btn btn-primary" onClick={calculate}>
            <Icon name="calculator" size={15} />
            Calculate
          </button>
          <label className="flex items-center gap-2 text-[13px]">
            <input
              type="checkbox"
              className="h-4 w-4 accent-[#087f5b]"
              checked={showWorking}
              onChange={(event) => setShowWorking(event.target.checked)}
            />
            Show the working
          </label>
          <span className="mono ml-auto text-[12px] text-ink-muted">{preview}</span>
        </div>
      </div>

      {error && <Notice tone="error">{error}</Notice>}

      {result && (
        <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
          <div className="panel p-5">
            <p className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Result</p>
            <p className="mono mt-2 text-[38px] leading-none">{result.text}</p>
            <p className="mono mt-2 text-[13px] text-ink-muted">= {result.decimal.toFixed(6)}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <CopyButton value={result.text} label="Copy fraction" />
              <CopyButton value={result.decimal.toFixed(6)} label="Copy decimal" />
            </div>
          </div>
          {showWorking && (
            <div className="panel p-5">
              <p className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Working</p>
              <ol className="mono mt-2 grid gap-1.5 text-[12.5px] text-ink-soft">
                {result.steps.map((step) => (
                  <li key={step} className="break-words">{step}</li>
                ))}
              </ol>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------- quadratics */

export function QuadraticSolver() {
  const [a, setA] = useState("1");
  const [b, setB] = useState("-3");
  const [c, setC] = useState("2");

  const A = Number(a);
  const B = Number(b);
  const C = Number(c);
  const discriminant = B * B - 4 * A * C;
  const vertexX = A !== 0 ? -B / (2 * A) : NaN;
  const vertexY = A !== 0 ? A * vertexX * vertexX + B * vertexX + C : NaN;

  const roots = useMemo(() => {
    if (!Number.isFinite(A) || A === 0) return [];
    if (discriminant < 0) return [];
    const sqrt = Math.sqrt(discriminant);
    const r1 = (-B + sqrt) / (2 * A);
    const r2 = (-B - sqrt) / (2 * A);
    return r1 === r2 ? [r1] : [r1, r2];
  }, [A, B, C, discriminant]);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <p className="mono mb-3 rounded-lg border border-line bg-surface-2 px-3 py-2 text-[14px]">
          {A || "a"}x² {B < 0 ? "−" : "+"} {Math.abs(B) || "b"}x {C < 0 ? "−" : "+"} {Math.abs(C) || "c"} = 0
        </p>
        <div className="grid grid-cols-3 gap-3">
          <Field label="a">
            <input className="input mono text-center" value={a} onChange={(event) => setA(event.target.value)} />
          </Field>
          <Field label="b">
            <input className="input mono text-center" value={b} onChange={(event) => setB(event.target.value)} />
          </Field>
          <Field label="c">
            <input className="input mono text-center" value={c} onChange={(event) => setC(event.target.value)} />
          </Field>
        </div>
        <div className="mt-4">
          <Notice tone={discriminant < 0 ? "warn" : "info"}>
            Discriminant b² − 4ac = <span className="mono">{discriminant}</span>.
            {discriminant > 0 && " Two distinct real roots."}
            {discriminant === 0 && " One repeated real root."}
            {discriminant < 0 && " No real roots — the parabola does not cross the axis."}
          </Notice>
        </div>
      </div>
      <div className="panel p-5">
        <div className="grid gap-3">
          <Stat label="Roots" value={roots.length ? roots.map((root) => root.toFixed(4)).join("  ·  ") : "No real roots"} />
          <Stat label="Vertex" value={Number.isFinite(vertexX) ? `(${vertexX.toFixed(2)}, ${vertexY.toFixed(2)})` : "—"} />
          <Stat label="Axis of symmetry" value={Number.isFinite(vertexX) ? `x = ${vertexX.toFixed(2)}` : "—"} />
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- gcd / lcm */

export function GcdLcmCalculator() {
  const [input, setInput] = useState("24, 36, 60");
  const numbers = input.split(/[^0-9-]+/).filter(Boolean).map(Number).filter((value) => Number.isFinite(value) && value !== 0);
  const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
  const lcm = (a: number, b: number) => Math.abs(a * b) / gcd(a, b);
  const g = numbers.reduce((acc, value) => gcd(acc, value), numbers[0] ?? 0);
  const l = numbers.reduce((acc, value) => lcm(acc, value), numbers[0] ?? 1);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Field label="Numbers" hint="Separate with commas, spaces or new lines.">
          <textarea className="textarea h-32" value={input} onChange={(event) => setInput(event.target.value)} />
        </Field>
      </div>
      <div className="panel flex flex-col justify-center gap-3 p-5">
        <Stat label="Greatest common divisor" value={numbers.length ? g : "—"} />
        <Stat label="Lowest common multiple" value={numbers.length ? l : "—"} />
        <p className="mono text-[12.5px] text-ink-muted">{numbers.length} numbers read</p>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- statistics */

export function StatisticsTool() {
  const [input, setInput] = useState("12, 15, 15, 18, 22, 25, 31");

  const values = input.split(/[^0-9.-]+/).filter(Boolean).map(Number).filter(Number.isFinite);
  const count = values.length;
  const mean = count ? values.reduce((sum, value) => sum + value, 0) / count : 0;
  const sorted = [...values].sort((a, b) => a - b);
  const median = count
    ? count % 2
      ? sorted[(count - 1) / 2]
      : (sorted[count / 2 - 1] + sorted[count / 2]) / 2
    : 0;
  const frequencies = new Map<number, number>();
  values.forEach((value) => frequencies.set(value, (frequencies.get(value) ?? 0) + 1));
  const topFrequency = Math.max(0, ...frequencies.values());
  const modes = [...frequencies.entries()].filter(([, freq]) => freq === topFrequency && freq > 1).map(([value]) => value);
  const variance = count > 1 ? values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (count - 1) : 0;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Field label="Data set" hint="Numbers separated by commas, spaces or new lines.">
          <textarea className="textarea h-48" value={input} onChange={(event) => setInput(event.target.value)} />
        </Field>
        <p className="mono mt-2 text-[12px] text-ink-muted">{count} values</p>
      </div>
      <div className="panel p-5">
        <div className="grid grid-cols-2 gap-3">
          <Stat label="Mean" value={count ? mean.toFixed(3) : "—"} />
          <Stat label="Median" value={count ? median.toFixed(3) : "—"} />
          <Stat label="Mode" value={modes.length ? modes.join(", ") : "none"} />
          <Stat label="Range" value={count ? String(sorted[count - 1] - sorted[0]) : "—"} />
          <Stat label="Variance (sample)" value={count > 1 ? variance.toFixed(3) : "—"} />
          <Stat label="Standard deviation" value={count > 1 ? Math.sqrt(variance).toFixed(3) : "—"} />
        </div>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- primes */

export function PrimeChecker() {
  const [value, setValue] = useState("97");

  const { prime, factors, divisors } = useMemo(() => {
    const n = Math.floor(Math.abs(Number(value)));
    if (!Number.isFinite(n) || n < 2) return { prime: false, factors: [] as number[], divisors: [] as number[] };
    let rest = n;
    const list: number[] = [];
    for (let factor = 2; factor * factor <= rest; factor += 1) {
      while (rest % factor === 0) {
        list.push(factor);
        rest /= factor;
      }
    }
    if (rest > 1) list.push(rest);
    const isPrime = list.length === 1 && list[0] === n;
    const divs: number[] = [];
    for (let d = 1; d * d <= n && divs.length < 200; d += 1) {
      if (n % d === 0) {
        divs.push(d);
        if (d !== n / d) divs.push(n / d);
      }
    }
    return { prime: isPrime, factors: list, divisors: divs.sort((a, b) => a - b).slice(0, 100) };
  }, [value]);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Field label="Number">
          <input className="input mono" value={value} onChange={(event) => setValue(event.target.value)} inputMode="numeric" />
        </Field>
        <div className="mt-4">
          <Notice tone={prime ? "success" : "info"}>
            {prime ? "This number is prime." : "This number is not prime (or is below 2)."}
          </Notice>
        </div>
      </div>
      <div className="panel p-5">
        <Stat label="Prime factorisation" value={factors.length ? factors.join(" × ") : "—"} />
        <div className="mt-4">
          <p className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Divisors</p>
          <p className="mono mt-1 break-words text-[13px] text-ink-soft">{divisors.join(", ") || "—"}</p>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- average */

export function AverageCalculator() {
  const [input, setInput] = useState("");
  const values = input.split(/[^0-9.-]+/).filter(Boolean).map(Number).filter(Number.isFinite);
  const sum = values.reduce((total, value) => total + value, 0);
  const average = values.length ? sum / values.length : 0;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Field label="Numbers">
          <textarea className="textarea h-40" value={input} onChange={(event) => setInput(event.target.value)} placeholder="10, 20, 30" />
        </Field>
      </div>
      <div className="panel flex flex-col justify-center gap-3 p-5">
        <Stat label="Average" value={values.length ? average.toFixed(4) : "—"} />
        <Stat label="Total" value={sum} />
        <Stat label="Count" value={values.length} />
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- triangle */

export function TriangleCalculator() {
  const [mode, setMode] = useState<"sides" | "right">("sides");
  const [a, setA] = useState("3");
  const [b, setB] = useState("4");
  const [c, setC] = useState("5");

  const A = Number(a);
  const B = Number(b);
  const C = Number(c);
  const valid = A > 0 && B > 0 && C > 0 && A + B > C && A + C > B && B + C > A;
  const semi = (A + B + C) / 2;
  const area = valid ? Math.sqrt(Math.max(0, semi * (semi - A) * (semi - B) * (semi - C))) : NaN;
  const angleA = valid ? (Math.acos((B * B + C * C - A * A) / (2 * B * C)) * 180) / Math.PI : NaN;
  const angleB = valid ? (Math.acos((A * A + C * C - B * B) / (2 * A * C)) * 180) / Math.PI : NaN;
  const angleC = valid ? 180 - angleA - angleB : NaN;
  const hypotenuse = mode === "right" ? Math.sqrt(A * A + B * B) : NaN;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Segmented
          ariaLabel="Mode"
          value={mode}
          onChange={setMode}
          options={[
            { value: "sides", label: "Three sides" },
            { value: "right", label: "Right triangle" },
          ]}
        />
        <div className="mt-4 grid grid-cols-3 gap-3">
          <Field label={mode === "right" ? "Side a" : "Side a"}>
            <input className="input mono text-center" value={a} onChange={(event) => setA(event.target.value)} />
          </Field>
          <Field label="Side b">
            <input className="input mono text-center" value={b} onChange={(event) => setB(event.target.value)} />
          </Field>
          {mode === "sides" && (
            <Field label="Side c">
              <input className="input mono text-center" value={c} onChange={(event) => setC(event.target.value)} />
            </Field>
          )}
        </div>
        {!valid && mode === "sides" && (
          <div className="mt-4">
            <Notice tone="warn">These three sides cannot form a triangle.</Notice>
          </div>
        )}
      </div>
      <div className="panel p-5">
        {mode === "right" ? (
          <div className="grid gap-3">
            <Stat label="Hypotenuse" value={Number.isFinite(hypotenuse) ? hypotenuse.toFixed(4) : "—"} sub="√(a² + b²)" />
            <Stat label="Area" value={Number.isFinite(A * B) ? ((A * B) / 2).toFixed(4) : "—"} />
            <Stat label="Perimeter" value={(A + B + hypotenuse).toFixed(4)} />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <Stat label="Area" value={valid ? area.toFixed(4) : "—"} />
            <Stat label="Perimeter" value={valid ? (A + B + C).toFixed(4) : "—"} />
            <Stat label="Angle A" value={valid ? `${angleA.toFixed(1)}°` : "—"} />
            <Stat label="Angle B" value={valid ? `${angleB.toFixed(1)}°` : "—"} />
            <Stat label="Angle C" value={valid ? `${angleC.toFixed(1)}°` : "—"} />
            <Stat label="Semi-perimeter" value={valid ? semi.toFixed(3) : "—"} />
          </div>
        )}
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- matrix */

function parseMatrix(text: string): number[][] {
  return text
    .trim()
    .split("\n")
    .map((line) => line.split(/[\s,]+/).map(Number).filter((value) => Number.isFinite(value)))
    .filter((row) => row.length > 0);
}

export function MatrixCalculator() {
  const [left, setLeft] = useState("1 2\n3 4");
  const [right, setRight] = useState("5 6\n7 8");
  const [op, setOp] = useState<"+" | "-" | "×">("×");

  const A = useMemo(() => parseMatrix(left), [left]);
  const B = useMemo(() => parseMatrix(right), [right]);

  const result = useMemo(() => {
    if (!A.length || !B.length) return { error: "Enter both matrices.", output: "" };
    if (op === "×") {
      if (A[0].length !== B.length) return { error: "For multiplication, the columns of A must equal the rows of B.", output: "" };
      const rows = A.map((row) =>
        B[0].map((_, columnIndex) => row.reduce((sum, value, index) => sum + value * B[index][columnIndex], 0)),
      );
      return { error: null, output: rows.map((row) => row.join("  ")).join("\n") };
    }
    if (A.length !== B.length || A[0].length !== B[0].length) {
      return { error: "Addition and subtraction need matrices of the same size.", output: "" };
    }
    const rows = A.map((row, rowIndex) =>
      row.map((value, columnIndex) => (op === "+" ? value + B[rowIndex][columnIndex] : value - B[rowIndex][columnIndex])),
    );
    return { error: null, output: rows.map((row) => row.join("  ")).join("\n") };
  }, [A, B, op]);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Segmented
          ariaLabel="Operation"
          value={op}
          onChange={setOp}
          options={[
            { value: "+", label: "A + B" },
            { value: "-", label: "A − B" },
            { value: "×", label: "A × B" },
          ]}
        />
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Field label="Matrix A" hint="One row per line, values separated by spaces.">
            <textarea className="textarea h-28" value={left} onChange={(event) => setLeft(event.target.value)} />
          </Field>
          <Field label="Matrix B">
            <textarea className="textarea h-28" value={right} onChange={(event) => setRight(event.target.value)} />
          </Field>
        </div>
        <p className="mono mt-2 text-[12px] text-ink-muted">
          A is {A.length}×{A[0]?.length ?? 0} · B is {B.length}×{B[0]?.length ?? 0}
        </p>
      </div>
      <div className="panel p-5">
        {result.error ? (
          <Notice tone="warn">{result.error}</Notice>
        ) : (
          <>
            <p className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Result</p>
            <pre className="mono mt-2 overflow-x-auto rounded-lg border border-line bg-surface-2 p-3 text-[13px]">{result.output}</pre>
            <div className="mt-3">
              <CopyButton value={result.output} label="Copy matrix" />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
