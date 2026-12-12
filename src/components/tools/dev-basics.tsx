"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Notice, Segmented, Stat } from "@/components/ui";

/* --------------------------------------------------------------------- JWT */

function b64urlDecode(value: string) {
  const normalised = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalised + "=".repeat((4 - (normalised.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function JwtDecoder() {
  const [token, setToken] = useState("");

  const result = useMemo(() => {
    if (!token.trim()) return { error: null as string | null, header: "", payload: "", expiry: null as Date | null, claims: 0 };
    const parts = token.trim().split(".");
    if (parts.length < 2) return { error: "A JWT has three parts separated by dots.", header: "", payload: "", expiry: null as Date | null, claims: 0 };
    try {
      const header = JSON.stringify(JSON.parse(b64urlDecode(parts[0])), null, 2);
      const payloadObject = JSON.parse(b64urlDecode(parts[1])) as Record<string, unknown>;
      const payload = JSON.stringify(payloadObject, null, 2);
      const exp = typeof payloadObject.exp === "number" ? new Date(payloadObject.exp * 1000) : null;
      return { error: null, header, payload, expiry: exp, claims: Object.keys(payloadObject).length };
    } catch {
      return { error: "Could not decode this token. Check that it is a complete JWT.", header: "", payload: "", expiry: null, claims: 0 };
    }
  }, [token]);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Field label="Token">
          <textarea className="textarea h-48 text-[12px]" value={token} onChange={(event) => setToken(event.target.value)} placeholder="eyJhbGciOi..." />
        </Field>
        <div className="mt-3 flex flex-wrap gap-2">
          <CopyButton value={result.payload} label="Copy payload" />
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setToken("")}>
            Clear
          </button>
        </div>
        <p className="mt-3 text-[12.5px] leading-relaxed text-ink-muted">
          Decoding is not verification. A signature is only valid if you check it with the issuer&apos;s
          key, which this tool does not do.
        </p>
      </div>
      <div className="panel p-5">
        {result.error ? (
          <Notice tone="error">{result.error}</Notice>
        ) : (
          <>
            {result.expiry && (
              <Notice tone={result.expiry.getTime() < Date.now() ? "warn" : "success"}>
                {result.expiry.getTime() < Date.now() ? "Expired" : "Valid until"}{" "}
                {result.expiry.toLocaleString()} · {result.claims} claims
              </Notice>
            )}
            <h2 className="mt-4 text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Header</h2>
            <pre className="mono mt-1 overflow-x-auto rounded-lg border border-line bg-surface-2 p-3 text-[12px]">{result.header || "—"}</pre>
            <h2 className="mt-4 text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Payload</h2>
            <pre className="mono mt-1 max-h-52 overflow-auto rounded-lg border border-line bg-surface-2 p-3 text-[12px]">{result.payload || "—"}</pre>
          </>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ minify */

function minifyCss(source: string) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{}:;,>~+])\s*/g, "$1")
    .replace(/;}/g, "}")
    .trim();
}

function minifyJs(source: string) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:])\/\/.*$/gm, "$1")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n")
    .replace(/\n{2,}/g, "\n");
}

function Minifier({ mode }: { mode: "css" | "js" }) {
  const [input, setInput] = useState(
    mode === "css"
      ? `/* card */\n.card {\n  padding: 24px;\n  border-radius: 12px;\n  border: 1px solid #e3e9e6;\n}`
      : `// calculate total\nfunction total(items) {\n  return items.reduce((sum, item) => sum + item.price, 0);\n}`,
  );
  const output = mode === "css" ? minifyCss(input) : minifyJs(input);
  const saved = input.length ? Math.max(0, Math.round((1 - output.length / input.length) * 100)) : 0;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Field label={`${mode.toUpperCase()} input`}>
          <textarea className="textarea h-64 text-[12.5px]" value={input} onChange={(event) => setInput(event.target.value)} spellCheck={false} />
        </Field>
      </div>
      <div className="panel p-5">
        <div className="grid grid-cols-3 gap-3">
          <Stat label="Original" value={`${(input.length / 1024).toFixed(2)} KB`} />
          <Stat label="Minified" value={`${(output.length / 1024).toFixed(2)} KB`} />
          <Stat label="Saved" value={`${saved}%`} />
        </div>
        <textarea className="textarea mt-4 h-48 text-[12.5px]" value={output} readOnly />
        <div className="mt-3">
          <CopyButton value={output} label="Copy minified" />
        </div>
        <p className="mt-3 text-[12.5px] text-ink-muted">
          {mode === "js"
            ? "Comment and whitespace removal only. It does not rename variables — use a real bundler for production output."
            : "Comments and redundant whitespace are removed. Valid CSS output, safe to paste."}
        </p>
      </div>
    </div>
  );
}

export function CssMinifier() {
  return <Minifier mode="css" />;
}

export function JsMinifier() {
  return <Minifier mode="js" />;
}

/* --------------------------------------------------------------- entities */

export function HtmlEntityTool() {
  const [input, setInput] = useState(`<a href="/tool/qr-generator">QR & PDFs</a>`);
  const [mode, setMode] = useState<"encode" | "decode">("encode");

  const output = useMemo(() => {
    if (mode === "encode") {
      return input.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
    }
    return input
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&");
  }, [input, mode]);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Segmented
          ariaLabel="Direction"
          value={mode}
          onChange={setMode}
          options={[
            { value: "encode", label: "Escape HTML" },
            { value: "decode", label: "Unescape HTML" },
          ]}
        />
        <Field label="Input" className="mt-4">
          <textarea className="textarea h-52 text-[13px]" value={input} onChange={(event) => setInput(event.target.value)} />
        </Field>
      </div>
      <div className="panel p-5">
        <Field label="Output">
          <textarea className="textarea h-52 text-[13px]" value={output} readOnly />
        </Field>
        <div className="mt-3">
          <CopyButton value={output} />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------- URL */

export function UrlParser() {
  const [raw, setRaw] = useState("https://driflare.com/tool/pdf?tab=merge&sort=name#download");

  const parsed = useMemo(() => {
    try {
      const url = new URL(raw);
      return {
        error: null as string | null,
        rows: [
          ["Protocol", url.protocol.replace(":", "")],
          ["Host", url.host],
          ["Hostname", url.hostname],
          ["Port", url.port || "(default)"],
          ["Path", url.pathname],
          ["Hash", url.hash || "(none)"],
          ["Origin", url.origin],
        ],
        params: [...url.searchParams.entries()],
      };
    } catch {
      return { error: "This is not a complete URL. Include the protocol, for example https://", rows: [], params: [] };
    }
  }, [raw]);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Field label="URL">
          <textarea className="textarea h-24 text-[13px]" value={raw} onChange={(event) => setRaw(event.target.value)} />
        </Field>
        {parsed.error && <div className="mt-3"><Notice tone="error">{parsed.error}</Notice></div>}
        <h2 className="mt-4 text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Query parameters</h2>
        <ul className="mt-2 divide-y divide-line border-y border-line">
          {parsed.params.map(([key, value]) => (
            <li key={key} className="flex items-center gap-3 py-2 text-[13px]">
              <span className="mono w-28 shrink-0 text-ink-muted">{key}</span>
              <span className="mono flex-1 break-all">{value}</span>
            </li>
          ))}
          {parsed.params.length === 0 && <li className="py-3 text-[13px] text-ink-muted">No parameters.</li>}
        </ul>
      </div>
      <div className="panel p-5">
        <ul className="divide-y divide-line border-y border-line">
          {parsed.rows.map(([label, value]) => (
            <li key={label} className="flex items-center gap-3 py-2.5 text-[13px]">
              <span className="w-24 shrink-0 text-ink-muted">{label}</span>
              <span className="mono flex-1 break-all">{value}</span>
              <CopyButton value={value} label="" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- CSV/JSON */

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        field += char;
      }
      continue;
    }
    if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (char !== "\r") {
      field += char;
    }
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((entry) => entry.some((cell) => cell.trim() !== ""));
}

export function CsvJsonConverter() {
  const [mode, setMode] = useState<"csv" | "json">("csv");
  const [input, setInput] = useState("name,category,price\nCompress PDF,documents,0\nQR generator,utilities,0\nImage resizer,image,0");

  const output = useMemo(() => {
    try {
      if (mode === "csv") {
        const rows = parseCsv(input);
        if (rows.length < 2) return "";
        const [header, ...body] = rows;
        const objects = body.map((row) =>
          Object.fromEntries(header.map((key, index) => [key.trim(), row[index] ?? ""])),
        );
        return JSON.stringify(objects, null, 2);
      }
      const parsed: unknown = JSON.parse(input);
      if (!Array.isArray(parsed) || parsed.length === 0) return "";
      const keys = Object.keys(parsed[0] as Record<string, unknown>);
      const escape = (value: unknown) => {
        const text = value === null || value === undefined ? "" : String(value);
        return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
      };
      return [keys.join(","), ...parsed.map((row) => keys.map((key) => escape((row as Record<string, unknown>)[key])).join(","))].join("\n");
    } catch {
      return "";
    }
  }, [input, mode]);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Segmented
          ariaLabel="Direction"
          value={mode}
          onChange={setMode}
          options={[
            { value: "csv", label: "CSV → JSON" },
            { value: "json", label: "JSON → CSV" },
          ]}
        />
        <Field label={mode === "csv" ? "CSV" : "JSON array"} className="mt-4">
          <textarea className="textarea h-64 text-[12.5px]" value={input} onChange={(event) => setInput(event.target.value)} spellCheck={false} />
        </Field>
      </div>
      <div className="panel p-5">
        <Field label="Output">
          <textarea className="textarea h-64 text-[12.5px]" value={output} readOnly />
        </Field>
        <div className="mt-3 flex gap-2">
          <CopyButton value={output} />
          {!output && <Notice tone="warn">Check the input format — no rows were parsed.</Notice>}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ chmod */

export function ChmodCalculator() {
  const [perms, setPerms] = useState({
    userRead: true, userWrite: true, userExecute: true,
    groupRead: true, groupWrite: false, groupExecute: true,
    otherRead: true, otherWrite: false, otherExecute: true,
  });

  const digits = ["user", "group", "other"].map((group) => {
    const read = perms[`${group}Read` as keyof typeof perms] ? 4 : 0;
    const write = perms[`${group}Write` as keyof typeof perms] ? 2 : 0;
    const execute = perms[`${group}Execute` as keyof typeof perms] ? 1 : 0;
    return read + write + execute;
  });

  const symbolic = digits
    .map((digit, index) => {
      const group = ["user", "group", "other"][index];
      return `${perms[`${group}Read` as keyof typeof perms] ? "r" : "-"}${perms[`${group}Write` as keyof typeof perms] ? "w" : "-"}${perms[`${group}Execute` as keyof typeof perms] ? "x" : "-"}`;
    })
    .join("");

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <div className="grid grid-cols-4 gap-2 text-[12.5px] text-ink-muted">
          <span />
          <span>Read</span>
          <span>Write</span>
          <span>Execute</span>
        </div>
        {(["user", "group", "other"] as const).map((group) => (
          <div key={group} className="mt-2 grid grid-cols-4 items-center gap-2 text-[13.5px] capitalize">
            <span>{group}</span>
            {(["Read", "Write", "Execute"] as const).map((action) => {
              const key = `${group}${action}` as keyof typeof perms;
              return (
                <input
                  key={key}
                  type="checkbox"
                  className="h-4 w-4 accent-[#087f5b]"
                  checked={perms[key]}
                  onChange={(event) => setPerms({ ...perms, [key]: event.target.checked })}
                  aria-label={`${group} ${action}`}
                />
              );
            })}
          </div>
        ))}
        <div className="mt-4 flex flex-wrap gap-2">
          {[["644", [true, true, false, true, false, false, true, false, false]], ["755", [true, true, true, true, false, true, true, false, true]], ["600", [true, true, false, false, false, false, false, false, false]]].map(([label, values]) => (
            <button
              key={label as string}
              type="button"
              className="chip"
              onClick={() =>
                setPerms({
                  userRead: (values as boolean[])[0], userWrite: (values as boolean[])[1], userExecute: (values as boolean[])[2],
                  groupRead: (values as boolean[])[3], groupWrite: (values as boolean[])[4], groupExecute: (values as boolean[])[5],
                  otherRead: (values as boolean[])[6], otherWrite: (values as boolean[])[7], otherExecute: (values as boolean[])[8],
                })
              }
            >
              {label as string}
            </button>
          ))}
        </div>
      </div>
      <div className="panel p-5">
        <div className="grid gap-3">
          <Stat label="Octal" value={digits.join("")} />
          <Stat label="Symbolic" value={symbolic} />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <CopyButton value={`chmod ${digits.join("")} filename`} label="Copy chmod command" />
          <CopyButton value={digits.join("")} label="Copy octal" />
        </div>
        <p className="mt-4 text-[12.5px] leading-relaxed text-ink-muted">
          4 is read, 2 is write, 1 is execute. Values add up per group, so read and write is 6.
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------- cron */

const fieldNames = ["minute", "hour", "day of month", "month", "day of week"];

function describeField(value: string, index: number): string {
  const name = fieldNames[index];
  if (value === "*") return `every ${name}`;
  if (/^\*\/\d+$/.test(value)) return `every ${value.split("/")[1]} ${name}s`;
  const list = value.split(",");
  if (list.length > 1) return `${name}s ${list.join(", ")}`;
  if (value.includes("-")) return `${name} range ${value}`;
  return `${name} ${value}`;
}

export function CronExplainer() {
  const [expression, setExpression] = useState("*/15 9-17 * * 1-5");

  const parts = expression.trim().split(/\s+/);
  const valid = parts.length === 5;
  const description = valid ? parts.map((part, index) => describeField(part, index)).join(", ") : "";

  const preview = useMemo(() => {
    if (!valid) return [];
    const [minute, hour] = parts;
    const minuteValues = minute.startsWith("*/") ? [0, Number(minute.slice(2))] : minute === "*" ? [0] : minute.split(",").map(Number);
    const hourValues = hour.includes("-") ? [Number(hour.split("-")[0])] : hour === "*" ? [9] : [Number(hour)];
    const times: string[] = [];
    for (let i = 0; i < 5; i += 1) {
      const m = minuteValues.length > 1 ? minuteValues[1] * i : minuteValues[0];
      const h = hourValues[0];
      times.push(
        `${new Date().toLocaleDateString("en-GB", { weekday: "short" })} ${String((h + Math.floor((m + i * 15) / 60)) % 24).padStart(2, "0")}:${String((m + i * 15) % 60).padStart(2, "0")}`,
      );
    }
    return times;
  }, [parts, valid]);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Field label="Cron expression" hint="Five fields: minute hour day-of-month month day-of-week">
          <input className="input mono" value={expression} onChange={(event) => setExpression(event.target.value)} />
        </Field>
        <div className="mt-3 flex flex-wrap gap-2">
          {["*/15 9-17 * * 1-5", "0 0 * * *", "30 6 * * 1", "0 */2 * * *"].map((value) => (
            <button key={value} type="button" className="chip" onClick={() => setExpression(value)}>
              {value}
            </button>
          ))}
        </div>
        <div className="mt-4">
          {valid ? (
            <Notice>
              Runs <span className="font-medium">{description}</span>.
            </Notice>
          ) : (
            <Notice tone="warn">A standard cron expression has exactly five fields.</Notice>
          )}
        </div>
      </div>
      <div className="panel p-5">
        <h2 className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Fields</h2>
        <ul className="mono mt-2 divide-y divide-line border-y border-line text-[13px]">
          {(valid ? parts : ["", "", "", "", ""]).map((part, index) => (
            <li key={fieldNames[index]} className="flex justify-between py-2">
              <span className="text-ink-muted">{fieldNames[index]}</span>
              <span>{part || "—"}</span>
            </li>
          ))}
        </ul>
        <h2 className="mt-4 text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Approximate upcoming runs</h2>
        <ul className="mono mt-2 space-y-1 text-[13px] text-ink-soft">
          {preview.map((time, index) => (
            <li key={`${time}-${index}`}>{time}</li>
          ))}
          {preview.length === 0 && <li className="text-ink-muted">—</li>}
        </ul>
      </div>
    </div>
  );
}
