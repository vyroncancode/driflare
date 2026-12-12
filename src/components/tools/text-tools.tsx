"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Segmented, Stat } from "@/components/ui";

/* -------------------------------------------------------------- word counter */

export function WordCounter() {
  const [text, setText] = useState("");

  const stats = useMemo(() => {
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const characters = text.length;
    const withoutSpaces = text.replace(/\s/g, "").length;
    const sentences = text.split(/[.!?]+(?:\s|$)/).filter((part) => part.trim()).length;
    const paragraphs = text.split(/\n{2,}/).filter((part) => part.trim()).length;
    const lines = text ? text.split("\n").length : 0;
    const unique = new Set(text.toLowerCase().match(/[\p{L}\p{N}'-]+/gu) ?? []).size;
    const readingMinutes = words / 225;
    const speakingMinutes = words / 130;
    const keywords = new Map<string, number>();
    for (const word of text.toLowerCase().match(/[\p{L}\p{N}'-]{4,}/gu) ?? []) {
      keywords.set(word, (keywords.get(word) ?? 0) + 1);
    }
    const top = [...keywords.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);
    return {
      words,
      characters,
      withoutSpaces,
      sentences,
      paragraphs,
      lines,
      unique,
      reading: Math.max(1, Math.ceil(readingMinutes)),
      speaking: Math.max(1, Math.ceil(speakingMinutes)),
      top,
    };
  }, [text]);

  return (
    <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
      <div className="panel p-5">
        <Field label="Your text">
          <textarea
            className="textarea h-80 font-sans text-[15px]"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Paste an article, an essay or an email here."
          />
        </Field>
        <div className="mt-3 flex flex-wrap gap-2">
          <CopyButton value={text} label="Copy text" />
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setText("")}>
            Clear
          </button>
        </div>
      </div>

      <div className="panel p-5">
        <div className="grid grid-cols-2 gap-3">
          <Stat label="Words" value={stats.words.toLocaleString()} />
          <Stat label="Characters" value={stats.characters.toLocaleString()} />
          <Stat label="No spaces" value={stats.withoutSpaces.toLocaleString()} />
          <Stat label="Unique words" value={stats.unique.toLocaleString()} />
          <Stat label="Sentences" value={stats.sentences.toLocaleString()} />
          <Stat label="Paragraphs" value={stats.paragraphs.toLocaleString()} />
          <Stat label="Reading time" value={`${stats.reading} min`} sub="at 225 words per minute" />
          <Stat label="Speaking time" value={`${stats.speaking} min`} sub="at 130 words per minute" />
        </div>

        <h2 className="mt-6 text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">
          Most repeated words
        </h2>
        {stats.top.length > 0 ? (
          <ul className="mt-2 divide-y divide-line border-y border-line">
            {stats.top.map(([word, count]) => (
              <li key={word} className="flex items-center justify-between py-2 text-[13.5px]">
                <span>{word}</span>
                <span className="mono text-ink-muted">
                  {count} · {((count / Math.max(stats.words, 1)) * 100).toFixed(1)}%
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-[13.5px] text-ink-muted">
            Words of four letters or more will appear here as you type.
          </p>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ case converter */

type CaseAction =
  | "sentence"
  | "title"
  | "upper"
  | "lower"
  | "camel"
  | "pascal"
  | "snake"
  | "kebab"
  | "constant";

const smallWords = new Set([
  "a","an","and","as","at","but","by","for","in","nor","of","on","or","per","the","to","vs","via","with",
]);

function applyCase(text: string, action: CaseAction): string {
  const words = text.split(/\s+/).filter(Boolean);
  switch (action) {
    case "sentence":
      return text
        .toLowerCase()
        .replace(/(^\s*\w|[.!?]\s*\w)/g, (part) => part.toUpperCase());
    case "title":
      return words
        .map((word, index) => {
          const lower = word.toLowerCase();
          if (index !== 0 && smallWords.has(lower)) return lower;
          return lower.charAt(0).toUpperCase() + lower.slice(1);
        })
        .join(" ");
    case "upper":
      return text.toUpperCase();
    case "lower":
      return text.toLowerCase();
    case "camel":
      return words
        .map((word, index) => {
          const clean = word.replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
          return index === 0 ? clean : clean.charAt(0).toUpperCase() + clean.slice(1);
        })
        .join("");
    case "pascal":
      return words
        .map((word) => {
          const clean = word.replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
          return clean.charAt(0).toUpperCase() + clean.slice(1);
        })
        .join("");
    case "snake":
      return words.map((word) => word.replace(/[^\p{L}\p{N}]/gu, "").toLowerCase()).join("_");
    case "kebab":
      return words.map((word) => word.replace(/[^\p{L}\p{N}]/gu, "").toLowerCase()).join("-");
    case "constant":
      return words.map((word) => word.replace(/[^\p{L}\p{N}]/gu, "").toUpperCase()).join("_");
  }
}

export function CaseConverter() {
  const [text, setText] = useState("");
  const [output, setOutput] = useState("");

  const actions: { key: CaseAction; label: string }[] = [
    { key: "sentence", label: "Sentence case" },
    { key: "title", label: "Title case" },
    { key: "upper", label: "UPPERCASE" },
    { key: "lower", label: "lowercase" },
    { key: "camel", label: "camelCase" },
    { key: "pascal", label: "PascalCase" },
    { key: "snake", label: "snake_case" },
    { key: "kebab", label: "kebab-case" },
    { key: "constant", label: "CONSTANT_CASE" },
  ];

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Field label="Input">
          <textarea
            className="textarea h-56 font-sans text-[14px]"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Paste the text you want to change."
          />
        </Field>
        <div className="mt-4 flex flex-wrap gap-2">
          {actions.map((action) => (
            <button
              key={action.key}
              type="button"
              className="chip"
              onClick={() => setOutput(applyCase(text, action.key))}
            >
              {action.label}
            </button>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setOutput(text.split("\n").map((line) => line.trimEnd()).join("\n"))}
          >
            Trim trailing spaces
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setOutput(text.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n"))}
          >
            Collapse whitespace
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setOutput(text.replace(/\s*\n\s*/g, " ").trim())}
          >
            Join lines
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setOutput([...new Set(text.split("\n"))].join("\n"))}
          >
            Remove duplicate lines
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setOutput(text.split("\n").sort((a, b) => a.localeCompare(b)).join("\n"))}
          >
            Sort lines
          </button>
        </div>
      </div>

      <div className="panel p-5">
        <Field label="Result">
          <textarea
            className="textarea h-56 font-sans text-[14px]"
            value={output}
            readOnly
            placeholder="The converted text appears here."
          />
        </Field>
        <div className="mt-4 flex flex-wrap gap-2">
          <CopyButton value={output} />
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setText(output)}>
            Use as input
          </button>
        </div>
        <p className="mono mt-3 text-[12.5px] text-ink-muted">
          {output.length.toLocaleString()} characters
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ text diff */

type DiffPart = { type: "same" | "add" | "remove"; value: string };

function diffWords(a: string[], b: string[]): DiffPart[] {
  const n = a.length;
  const m = b.length;
  const table: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) {
      table[i][j] = a[i] === b[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
    }
  }
  const parts: DiffPart[] = [];
  const push = (type: DiffPart["type"], value: string) => {
    const last = parts[parts.length - 1];
    if (last && last.type === type) last.value += ` ${value}`;
    else parts.push({ type, value });
  };
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      push("same", a[i]);
      i += 1;
      j += 1;
    } else if (table[i + 1][j] >= table[i][j + 1]) {
      push("remove", a[i]);
      i += 1;
    } else {
      push("add", b[j]);
      j += 1;
    }
  }
  while (i < n) {
    push("remove", a[i]);
    i += 1;
  }
  while (j < m) {
    push("add", b[j]);
    j += 1;
  }
  return parts;
}

export function TextDiff() {
  const [left, setLeft] = useState("");
  const [right, setRight] = useState("");

  const parts = useMemo(() => {
    const a = left.split(/\s+/).filter(Boolean).slice(0, 4000);
    const b = right.split(/\s+/).filter(Boolean).slice(0, 4000);
    if (!a.length && !b.length) return null;
    return diffWords(a, b);
  }, [left, right]);

  const added = parts?.filter((part) => part.type === "add").length ?? 0;
  const removed = parts?.filter((part) => part.type === "remove").length ?? 0;

  return (
    <div className="grid gap-5">
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="panel p-5">
          <Field label="Original text">
            <textarea
              className="textarea h-48 font-sans text-[14px]"
              value={left}
              onChange={(event) => setLeft(event.target.value)}
            />
          </Field>
        </div>
        <div className="panel p-5">
          <Field label="Changed text">
            <textarea
              className="textarea h-48 font-sans text-[14px]"
              value={right}
              onChange={(event) => setRight(event.target.value)}
            />
          </Field>
        </div>
      </div>

      <div className="panel p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Differences</h2>
          <div className="flex gap-3 text-[13px]">
            <span className="mono rounded bg-emerald-100 px-2 py-0.5 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300">
              +{added} words
            </span>
            <span className="mono rounded bg-red-100 px-2 py-0.5 text-red-800 dark:bg-red-500/15 dark:text-red-300">
              −{removed} words
            </span>
          </div>
        </div>
        {parts ? (
          <p className="mt-4 text-[14.5px] leading-loose">
            {parts.map((part, index) => (
              <span
                key={index}
                className={
                  part.type === "add"
                    ? "rounded bg-emerald-100 px-1 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-200"
                    : part.type === "remove"
                      ? "rounded bg-red-100 px-1 text-red-900 line-through decoration-red-400 dark:bg-red-500/20 dark:text-red-200"
                      : ""
                }
              >
                {part.value}{" "}
              </span>
            ))}
          </p>
        ) : (
          <p className="mt-4 text-[13.5px] text-ink-muted">
            Paste text in both boxes to compare them word by word.
          </p>
        )}
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- lorem ipsum */

const sentences = [
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
  "Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
  "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.",
  "Nisi ut aliquip ex ea commodo consequat.",
  "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum.",
  "Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia.",
  "Deserunt mollit anim id est laborum.",
  "Curabitur pretium tincidunt lacus, nulla gravida orci a odio.",
  "Nullam varius, turpis et commodo pharetra, est eros bibendum elit.",
  "Praesent commodo cursus magna, vel scelerisque nisl consectetur et.",
  "Donec ullamcorper nulla non metus auctor fringilla.",
  "Vestibulum id ligula porta felis euismod semper.",
];

export function LoremIpsum() {
  const [unit, setUnit] = useState<"paragraphs" | "sentences" | "words">("paragraphs");
  const [count, setCount] = useState(3);
  const [classic, setClassic] = useState(true);
  const [output, setOutput] = useState("");

  function generate() {
    const pool = classic ? sentences : sentences.slice(7);
    if (unit === "words") {
      const words = pool.join(" ").replace(/[.]/g, "").split(" ");
      const result = Array.from({ length: count }, (_, i) => words[i % words.length]);
      setOutput(result.join(" "));
      return;
    }
    if (unit === "sentences") {
      const result = Array.from({ length: count }, (_, i) => pool[i % pool.length]);
      setOutput(result.join(" "));
      return;
    }
    const paragraphs = Array.from({ length: count }, (_, index) => {
      const length = 4 + (index % 3);
      return Array.from({ length }, (_, i) => pool[(index * 3 + i) % pool.length]).join(" ");
    });
    setOutput(paragraphs.join("\n\n"));
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
      <div className="panel p-5">
        <Field label="Quantity">
          <Segmented
            ariaLabel="Unit"
            value={unit}
            onChange={setUnit}
            options={[
              { value: "paragraphs", label: "Paragraphs" },
              { value: "sentences", label: "Sentences" },
              { value: "words", label: "Words" },
            ]}
          />
        </Field>
        <Field label={`How many — ${count}`} className="mt-4">
          <input
            type="range"
            min={1}
            max={unit === "words" ? 200 : 12}
            value={count}
            onChange={(event) => setCount(Number(event.target.value))}
            className="w-full accent-[#087f5b]"
          />
        </Field>
        <label className="mt-4 flex items-center gap-2.5 text-[13.5px]">
          <input
            type="checkbox"
            className="h-4 w-4 accent-[#087f5b]"
            checked={classic}
            onChange={(event) => setClassic(event.target.checked)}
          />
          Start with “Lorem ipsum dolor sit amet”
        </label>
        <button type="button" className="btn btn-primary mt-5" onClick={generate}>
          Generate
        </button>
      </div>

      <div className="panel p-5">
        <textarea
          className="textarea h-72 font-sans text-[14px]"
          value={output}
          readOnly
          placeholder="Press generate to fill this box."
        />
        <div className="mt-3 flex flex-wrap gap-2">
          <CopyButton value={output} />
          <span className="mono text-[12.5px] text-ink-muted">
            {output.length.toLocaleString()} characters · {output.trim() ? output.trim().split(/\s+/).length : 0} words
          </span>
        </div>
      </div>
    </div>
  );
}
