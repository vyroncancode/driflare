"use client";

import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { CopyButton, Field, Notice, Segmented, Stat } from "@/components/ui";
import { Icon } from "@/components/icons";
import { FractionDisplay } from "@/components/fraction-display";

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
  const [result, setResult] = useState<{ numerator: number; denominator: number; decimal: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const columns = rows.length;

  function update(id: string, changes: Partial<Row>) {
    setRows(rows.map((row) => (row.id === id ? { ...row, ...changes } : row)));
    setResult(null);
    setError(null);
  }

  function addRow() {
    setRows([...rows, { id: uid(), n: "", d: "", op: "+" }]);
    setResult(null);
  }

  function calculate() {
    let numerator = Number(rows[0]?.n);
    let denominator = Number(rows[0]?.d);
    if (!rows[0]?.n.trim() || !rows[0]?.d.trim() || !Number.isSafeInteger(numerator) || !Number.isSafeInteger(denominator) || denominator === 0) {
      setError("Fill in a numerator and a non-zero denominator for the first fraction.");
      setResult(null);
      return;
    }
    for (let index = 1; index < rows.length; index += 1) {
      const row = rows[index];
      const nextN = Number(row.n);
      const nextD = Number(row.d);
      if (!row.n.trim() || !row.d.trim() || !Number.isSafeInteger(nextN) || !Number.isSafeInteger(nextD) || nextD === 0) {
        setError(`Fraction ${index + 1} needs a numerator and a non-zero denominator.`);
        setResult(null);
        return;
      }
      if (row.op === "+") {
        numerator = numerator * nextD + nextN * denominator;
        denominator = denominator * nextD;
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
      if (!Number.isSafeInteger(numerator) || !Number.isSafeInteger(denominator)) {
        setError("The numbers are too large to calculate safely. Try smaller values.");
        setResult(null);
        return;
      }
    }
    const simple = simplify(numerator, denominator);
    setError(null);
    setResult({ numerator: simple.n, denominator: simple.d, decimal: simple.n / simple.d });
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
              onClick={() => {
                setRows([{ id: uid(), n: "", d: "", op: "+" }]);
                setResult(null);
                setError(null);
              }}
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
                  onClick={() => {
                    setRows(rows.filter((entry) => entry.id !== row.id));
                    setResult(null);
                  }}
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
            <div className="mt-3 flex min-h-20 items-center justify-center text-[36px] font-medium">
              <FractionDisplay numerator={result.numerator} denominator={result.denominator} mixed />
            </div>
            <p className="mt-2 text-center text-[13px] text-ink-muted">≈ {result.decimal.toFixed(6)}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <CopyButton value={formatFraction(result.numerator, result.denominator)} label="Copy fraction" />
              <CopyButton value={result.decimal.toFixed(6)} label="Copy decimal" />
            </div>
          </div>
          {showWorking && (
            <div className="panel p-5">
              <p className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Working</p>
              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-4 text-[21px] text-ink-soft">
                {rows.map((row, index) => (
                  <span key={row.id} className="inline-flex items-center gap-3">
                    {index > 0 && <span>{row.op}</span>}
                    <FractionDisplay
                      numerator={Number(row.n) * (Number(row.d) < 0 ? -1 : 1)}
                      denominator={Math.abs(Number(row.d))}
                    />
                  </span>
                ))}
                <span>=</span>
                <FractionDisplay numerator={result.numerator} denominator={result.denominator} mixed />
              </div>
              <p className="mt-4 text-[12.5px] text-ink-muted">The answer is reduced to its simplest form.</p>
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

type MatrixCells = string[][];
type NumericMatrix = number[][];
type MatrixOperation = "add" | "subtract" | "multiply" | "transpose" | "determinant" | "inverse" | "solve";
const MAX_MATRIX_DIMENSION = 20;

function resizeMatrix(matrix: MatrixCells, rows: number, columns: number): MatrixCells {
  return Array.from({ length: rows }, (_, row) =>
    Array.from({ length: columns }, (_, column) => matrix[row]?.[column] ?? ""),
  );
}

function MatrixBracket({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <div className="inline-flex items-stretch gap-2" role="group" aria-label={label}>
      <span aria-hidden className="w-2 rounded-l-sm border-y-2 border-l-2 border-ink-soft" />
      {children}
      <span aria-hidden className="w-2 rounded-r-sm border-y-2 border-r-2 border-ink-soft" />
    </div>
  );
}

function MatrixEditor({
  label,
  values,
  onChange,
  onResize,
}: {
  label: string;
  values: MatrixCells;
  onChange: (row: number, column: number, value: string) => void;
  onResize: (rows: number, columns: number) => void;
}) {
  const rows = values.length;
  const columns = values[0]?.length ?? 0;
  return (
    <section className="rounded-lg border border-line p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-[13.5px] font-medium">{label}</h3>
        <div className="flex items-center gap-2 text-[12px] text-ink-muted">
          <label>
            <span className="sr-only">{label} rows</span>
            <select className="select !py-1" value={rows} onChange={(event) => onResize(Number(event.target.value), columns)} aria-label={`${label} rows`}>
              {Array.from({ length: MAX_MATRIX_DIMENSION }, (_, index) => index + 1).map((count) => <option key={count} value={count}>{count} rows</option>)}
            </select>
          </label>
          <label>
            <span className="sr-only">{label} columns</span>
            <select className="select !py-1" value={columns} onChange={(event) => onResize(rows, Number(event.target.value))} aria-label={`${label} columns`}>
              {Array.from({ length: MAX_MATRIX_DIMENSION }, (_, index) => index + 1).map((count) => <option key={count} value={count}>{count} columns</option>)}
            </select>
          </label>
        </div>
      </div>
      <div className="mt-3 overflow-x-auto pb-1">
        <MatrixBracket label={`${label} matrix`}>
          <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${columns}, minmax(3.25rem, 4rem))` }}>
            {values.flatMap((row, rowIndex) =>
              row.map((value, columnIndex) => (
                <input
                  key={`${rowIndex}-${columnIndex}`}
                  className="input mono !px-1 text-center"
                  type="number"
                  step="any"
                  inputMode="decimal"
                  value={value}
                  onChange={(event) => onChange(rowIndex, columnIndex, event.target.value)}
                  aria-label={`${label}, row ${rowIndex + 1}, column ${columnIndex + 1}`}
                />
              )),
            )}
          </div>
        </MatrixBracket>
      </div>
    </section>
  );
}

function determinant(matrix: NumericMatrix): number {
  const size = matrix.length;
  const values = matrix.map((row) => [...row]);
  let result = 1;
  for (let column = 0; column < size; column += 1) {
    let pivot = column;
    for (let row = column + 1; row < size; row += 1) {
      if (Math.abs(values[row][column]) > Math.abs(values[pivot][column])) pivot = row;
    }
    if (Math.abs(values[pivot][column]) < 1e-12) return 0;
    if (pivot !== column) {
      [values[pivot], values[column]] = [values[column], values[pivot]];
      result *= -1;
    }
    const pivotValue = values[column][column];
    result *= pivotValue;
    for (let row = column + 1; row < size; row += 1) {
      const factor = values[row][column] / pivotValue;
      for (let index = column + 1; index < size; index += 1) values[row][index] -= factor * values[column][index];
    }
  }
  return result;
}

function inverse(matrix: NumericMatrix): NumericMatrix | null {
  const size = matrix.length;
  const values = matrix.map((row, index) => [...row, ...Array.from({ length: size }, (_, column) => Number(index === column))]);
  for (let column = 0; column < size; column += 1) {
    let pivot = column;
    for (let row = column + 1; row < size; row += 1) {
      if (Math.abs(values[row][column]) > Math.abs(values[pivot][column])) pivot = row;
    }
    if (Math.abs(values[pivot][column]) < 1e-12) return null;
    [values[pivot], values[column]] = [values[column], values[pivot]];
    const divisor = values[column][column];
    values[column] = values[column].map((value) => value / divisor);
    for (let row = 0; row < size; row += 1) {
      if (row === column) continue;
      const factor = values[row][column];
      values[row] = values[row].map((value, index) => value - factor * values[column][index]);
    }
  }
  return values.map((row) => row.slice(size));
}

function solveSystem(matrix: NumericMatrix, constants: NumericMatrix): NumericMatrix | null {
  const size = matrix.length;
  const values = matrix.map((row, index) => [...row, constants[index][0]]);
  for (let column = 0; column < size; column += 1) {
    let pivot = column;
    for (let row = column + 1; row < size; row += 1) {
      if (Math.abs(values[row][column]) > Math.abs(values[pivot][column])) pivot = row;
    }
    if (Math.abs(values[pivot][column]) < 1e-12) return null;
    [values[pivot], values[column]] = [values[column], values[pivot]];
    const divisor = values[column][column];
    values[column] = values[column].map((value) => value / divisor);
    for (let row = 0; row < size; row += 1) {
      if (row === column) continue;
      const factor = values[row][column];
      values[row] = values[row].map((value, index) => value - factor * values[column][index]);
    }
  }
  return values.map((row) => [row[size]]);
}

function displayNumber(value: number): string {
  const rounded = Number(value.toFixed(6));
  return Object.is(rounded, -0) ? "0" : String(rounded);
}

export function MatrixCalculator() {
  const [left, setLeft] = useState<MatrixCells>([["1", "2"], ["3", "4"]]);
  const [right, setRight] = useState<MatrixCells>([["5", "6"], ["7", "8"]]);
  const [operation, setOperation] = useState<MatrixOperation>("multiply");
  const needsRight = ["add", "subtract", "multiply", "solve"].includes(operation);

  const updateCell = (which: "left" | "right", row: number, column: number, value: string) => {
    const setter = which === "left" ? setLeft : setRight;
    setter((matrix) => matrix.map((cells, rowIndex) => rowIndex === row
      ? cells.map((cell, columnIndex) => columnIndex === column ? value : cell)
      : cells));
  };
  const resize = (which: "left" | "right", rows: number, columns: number) => {
    const setter = which === "left" ? setLeft : setRight;
    setter((matrix) => resizeMatrix(matrix, rows, columns));
  };

  const parsed = useMemo(() => {
    const parse = (cells: MatrixCells): { values?: NumericMatrix; error?: string } => {
      const values = cells.map((row) => row.map(Number));
      if (cells.some((row) => row.some((value) => value.trim() === "" || !Number.isFinite(Number(value))))) {
        return { error: "Fill every visible cell with a valid number." };
      }
      return { values };
    };
    return { A: parse(left), B: parse(right) };
  }, [left, right]);

  const result = useMemo((): { error: string | null; matrix?: NumericMatrix; scalar?: number } => {
    const A = parsed.A.values;
    const B = parsed.B.values;
    if (!A) return { error: `Matrix A: ${parsed.A.error}` };
    if (needsRight && !B) return { error: `Matrix B: ${parsed.B.error}` };
    const rows = A.length;
    const columns = A[0].length;

    if (operation === "transpose") return { error: null, matrix: A[0].map((_, column) => A.map((row) => row[column])) };
    if (operation === "determinant" || operation === "inverse") {
      if (rows !== columns) return { error: "Determinants and inverses require a square matrix." };
      if (operation === "determinant") return { error: null, scalar: determinant(A) };
      const inverted = inverse(A);
      return inverted ? { error: null, matrix: inverted } : { error: "This matrix has no inverse because its determinant is zero." };
    }
    if (!B) return { error: "Enter matrix B." };
    if (operation === "add" || operation === "subtract") {
      if (rows !== B.length || columns !== B[0].length) return { error: "Addition and subtraction require matrices with the same dimensions." };
      return {
        error: null,
        matrix: A.map((row, rowIndex) => row.map((value, columnIndex) =>
          operation === "add" ? value + B[rowIndex][columnIndex] : value - B[rowIndex][columnIndex])),
      };
    }
    if (operation === "multiply") {
      if (columns !== B.length) return { error: "Matrix multiplication requires the columns of A to equal the rows of B." };
      return {
        error: null,
        matrix: A.map((row) => B[0].map((_, columnIndex) =>
          row.reduce((sum, value, index) => sum + value * B[index][columnIndex], 0))),
      };
    }
    if (rows !== columns) return { error: "Solving a system requires a square coefficient matrix." };
    if (B.length !== rows || B[0].length !== 1) return { error: "The constants matrix must have one column and one row per equation." };
    const solution = solveSystem(A, B);
    return solution
      ? { error: null, matrix: solution }
      : { error: "This system has no unique solution because its coefficient matrix is singular." };
  }, [needsRight, operation, parsed]);

  const renderedMatrix = result.matrix?.map((row) => row.map(displayNumber)) ?? [];
  const copyValue = result.matrix
    ? renderedMatrix.map((row) => row.join("\t")).join("\n")
    : result.scalar === undefined ? "" : displayNumber(result.scalar);

  return (
    <div className="grid gap-5">
      <div className="panel p-5">
        <Field label="Operation">
          <select
            className="select"
            value={operation}
            onChange={(event) => {
              const next = event.target.value as MatrixOperation;
              setOperation(next);
              if (next === "solve") setRight((matrix) => resizeMatrix(matrix, left.length, 1));
            }}
          >
            <option value="add">Add: A + B</option>
            <option value="subtract">Subtract: A − B</option>
            <option value="multiply">Multiply: A × B</option>
            <option value="transpose">Transpose: Aᵀ</option>
            <option value="determinant">Determinant: det(A)</option>
            <option value="inverse">Inverse: A⁻¹</option>
            <option value="solve">Solve system: Ax = b</option>
          </select>
        </Field>
        <div className={`mt-4 grid gap-3 ${needsRight ? "lg:grid-cols-2" : ""}`}>
          <MatrixEditor
            label={operation === "solve" ? "Coefficients A" : "Matrix A"}
            values={left}
            onChange={(row, column, value) => updateCell("left", row, column, value)}
            onResize={(rows, columns) => {
              resize("left", rows, columns);
              if (operation === "solve") setRight((matrix) => resizeMatrix(matrix, rows, 1));
            }}
          />
          {needsRight && (
            <MatrixEditor
              label={operation === "solve" ? "Constants b" : "Matrix B"}
              values={right}
              onChange={(row, column, value) => updateCell("right", row, column, value)}
              onResize={(rows, columns) => resize("right", rows, operation === "solve" ? 1 : columns)}
            />
          )}
        </div>
        {operation === "solve" && (
          <p className="mt-3 text-[12.5px] text-ink-muted">Each row is one equation: coefficient matrix A multiplied by unknowns x equals constants b.</p>
        )}
      </div>

      <div className="panel p-5">
        <p className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">
          {operation === "solve" ? "Solution" : operation === "determinant" ? "Determinant" : "Result"}
        </p>
        {result.error ? (
          <div className="mt-3"><Notice tone="warn">{result.error}</Notice></div>
        ) : (
          <div className="mt-4">
            {result.scalar !== undefined ? (
              <p className="text-[28px] font-medium tabular-nums">{displayNumber(result.scalar)}</p>
            ) : result.matrix && (
              <div className="overflow-x-auto py-1">
                <MatrixBracket label="Calculated matrix">
                  <div className="grid gap-x-4 gap-y-2 text-center font-mono text-[15px] tabular-nums" style={{ gridTemplateColumns: `repeat(${renderedMatrix[0]?.length ?? 1}, minmax(2rem, auto))` }}>
                    {renderedMatrix.flatMap((row, rowIndex) => row.map((value, columnIndex) => <span key={`${rowIndex}-${columnIndex}`}>{value}</span>))}
                  </div>
                </MatrixBracket>
              </div>
            )}
            {operation === "solve" && result.matrix && (
              <p className="mt-3 text-[13.5px] text-ink-soft">
                {result.matrix.map((row, index) => `x${index + 1} = ${displayNumber(row[0])}`).join(" · ")}
              </p>
            )}
            <div className="mt-4"><CopyButton value={copyValue} label="Copy result" /></div>
          </div>
        )}
      </div>
    </div>
  );
}
