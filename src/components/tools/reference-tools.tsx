"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CopyButton, Field, Notice, Stat } from "@/components/ui";
import { Icon } from "@/components/icons";

/* ---------------------------------------------------------- json to typescript */

type Shape = { [key: string]: Shape | string } | string;

function shapeOf(value: unknown): string {
  if (value === null) return "null";
  if (Array.isArray(value)) {
    if (value.length === 0) return "unknown[]";
    const unique = [...new Set(value.map((item) => shapeOf(item)))];
    return `(${unique.join(" | ")})[]`;
  }
  if (typeof value === "object") return "object";
  return typeof value;
}

function toInterface(value: unknown, name = "Root"): string {
  if (typeof value !== "object" || value === null) return `type ${name} = ${shapeOf(value)};`;
  const entries = Object.entries(value as Record<string, unknown>);
  const lines = entries.map(([key, item]) => {
    const safeKey = /^[A-Za-z_$][\w$]*$/.test(key) ? key : `"${key}"`;
    return `  ${safeKey}: ${shapeOf(item)};`;
  });
  return `interface ${name} {\n${lines.join("\n")}\n}`;
}

export function JsonToTypescript() {
  const [input, setInput] = useState('{"id": 1, "name": "Driflare", "tags": ["tools"], "owner": {"name": "John Doe", "verified": true}}');

  const { output, error } = useMemo(() => {
    try {
      const parsed: unknown = JSON.parse(input);
      return { output: toInterface(parsed), error: null as string | null };
    } catch (cause) {
      return { output: "", error: cause instanceof Error ? cause.message : "Invalid JSON" };
    }
  }, [input]);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Field label="JSON sample">
          <textarea className="textarea h-64 text-[12.5px]" value={input} onChange={(event) => setInput(event.target.value)} spellCheck={false} />
        </Field>
      </div>
      <div className="panel p-5">
        {error ? (
          <Notice tone="error">{error}</Notice>
        ) : (
          <>
            <pre className="mono overflow-x-auto rounded-lg border border-line bg-surface-2 p-3 text-[12.5px]">{output}</pre>
            <div className="mt-3">
              <CopyButton value={output} label="Copy interface" />
            </div>
            <p className="mt-3 text-[12.5px] text-ink-muted">
              Nested objects become inline object types. Adjust by hand where you need a named type.
            </p>
          </>
        )}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- sql format */

const keywords = ["select", "from", "where", "inner join", "left join", "right join", "join", "group by", "order by", "having", "limit", "insert into", "values", "update", "set", "delete from", "and", "or", "on"];

export function SqlFormatter() {
  const [input, setInput] = useState("select id, name, category from tools where active = true and price = 0 order by name limit 20");

  const output = useMemo(() => {
    let text = ` ${input.replace(/\s+/g, " ").trim()} `;
    keywords.forEach((keyword) => {
      const regex = new RegExp(`\\s${keyword.replace(" ", "\\s")}\\s`, "gi");
      const upper = keyword.toUpperCase().includes("JOIN") || ["select", "from", "where", "and", "or", "on", "limit", "values", "set", "having"].includes(keyword) ? ` ${keyword.toUpperCase()} ` : ` ${keyword.replace(/\b\w/g, (c) => c.toUpperCase())} `;
      text = text.replace(regex, upper);
    });
    const breaks = ["SELECT", "FROM", "WHERE", "INNER JOIN", "LEFT JOIN", "RIGHT JOIN", "JOIN", "GROUP BY", "ORDER BY", "HAVING", "LIMIT", "INSERT INTO", "VALUES", "UPDATE", "SET", "DELETE FROM"];
    breaks.forEach((keyword) => {
      text = text.split(keyword).join(`\n${keyword}`);
    });
    return text
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .join("\n")
      .replace(/\bAND\b/g, "\n  AND")
      .replace(/\bOR\b/g, "\n  OR");
  }, [input]);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Field label="Query">
          <textarea className="textarea h-56 text-[12.5px]" value={input} onChange={(event) => setInput(event.target.value)} spellCheck={false} />
        </Field>
      </div>
      <div className="panel p-5">
        <Field label="Formatted">
          <textarea className="textarea h-56 text-[12.5px]" value={output} readOnly />
        </Field>
        <div className="mt-3">
          <CopyButton value={output} label="Copy query" />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ http statuses */

const statuses: [number, string, string][] = [
  [100, "Continue", "The server received the headers and the client should continue."],
  [101, "Switching Protocols", "The server is switching protocols as requested."],
  [200, "OK", "The request succeeded and the response contains the result."],
  [201, "Created", "A new resource was created, usually after a POST."],
  [202, "Accepted", "The request was accepted for processing but is not finished."],
  [204, "No Content", "Success with nothing to return, often used for DELETE."],
  [206, "Partial Content", "Part of the resource is returned, used for range requests."],
  [301, "Moved Permanently", "The resource has a new permanent URL. Search engines update."],
  [302, "Found", "A temporary redirect. Keep requesting the original URL."],
  [304, "Not Modified", "The cached copy is still valid; no body is sent."],
  [307, "Temporary Redirect", "A temporary redirect that keeps the HTTP method."],
  [308, "Permanent Redirect", "A permanent redirect that keeps the HTTP method."],
  [400, "Bad Request", "The server could not understand the request syntax."],
  [401, "Unauthorized", "Authentication is required or the credentials failed."],
  [403, "Forbidden", "The server understood the request but refuses to authorise it."],
  [404, "Not Found", "No resource exists at this address."],
  [405, "Method Not Allowed", "The method is not supported for this resource."],
  [408, "Request Timeout", "The client took too long to send the request."],
  [409, "Conflict", "The request conflicts with the current state of the resource."],
  [410, "Gone", "The resource existed but has been permanently removed."],
  [413, "Payload Too Large", "The request body is larger than the server allows."],
  [415, "Unsupported Media Type", "The content type is not supported by the server."],
  [418, "I'm a Teapot", "An April Fools' joke that became a reserved code."],
  [422, "Unprocessable Content", "The syntax is fine but the content cannot be processed."],
  [429, "Too Many Requests", "Rate limiting is in effect; wait before retrying."],
  [500, "Internal Server Error", "The server hit an unexpected condition."],
  [501, "Not Implemented", "The server does not support the requested functionality."],
  [502, "Bad Gateway", "An upstream server returned an invalid response."],
  [503, "Service Unavailable", "The server is overloaded or down for maintenance."],
  [504, "Gateway Timeout", "An upstream server did not respond in time."],
];

export function HttpStatusCodes() {
  const [query, setQuery] = useState("");
  const filtered = statuses.filter(([code, name, description]) =>
    `${code} ${name} ${description}`.toLowerCase().includes(query.toLowerCase()),
  );

  const colour = (code: number) =>
    code < 200 ? "text-ink-muted" : code < 300 ? "text-brand" : code < 400 ? "text-amber-600 dark:text-amber-400" : "text-red-600 dark:text-red-400";

  return (
    <div className="grid gap-5">
      <div className="panel p-5">
        <Field label="Search status codes">
          <input className="input" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="404, redirect, rate limit" />
        </Field>
      </div>
      <div className="panel overflow-hidden">
        <ul className="divide-y divide-line">
          {filtered.map(([code, name, description]) => (
            <li key={code} className="flex gap-4 px-4 py-3">
              <span className={`mono w-12 shrink-0 text-[15px] font-medium ${colour(code)}`}>{code}</span>
              <span>
                <span className="block text-[13.5px] font-medium">{name}</span>
                <span className="block text-[12.5px] text-ink-muted">{description}</span>
              </span>
            </li>
          ))}
          {filtered.length === 0 && <li className="px-4 py-6 text-[13.5px] text-ink-muted">No code matches that search.</li>}
        </ul>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- mime types */

const mimes: [string, string][] = [
  ["html", "text/html"], ["css", "text/css"], ["js", "text/javascript"], ["mjs", "text/javascript"],
  ["json", "application/json"], ["xml", "application/xml"], ["csv", "text/csv"], ["txt", "text/plain"],
  ["md", "text/markdown"], ["pdf", "application/pdf"], ["zip", "application/zip"], ["gz", "application/gzip"],
  ["png", "image/png"], ["jpg", "image/jpeg"], ["jpeg", "image/jpeg"], ["gif", "image/gif"],
  ["webp", "image/webp"], ["avif", "image/avif"], ["svg", "image/svg+xml"], ["ico", "image/x-icon"],
  ["mp3", "audio/mpeg"], ["wav", "audio/wav"], ["ogg", "audio/ogg"], ["flac", "audio/flac"],
  ["mp4", "video/mp4"], ["webm", "video/webm"], ["mov", "video/quicktime"], ["woff", "font/woff"],
  ["woff2", "font/woff2"], ["ttf", "font/ttf"], ["otf", "font/otf"], ["wasm", "application/wasm"],
  ["doc", "application/msword"], ["docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
  ["xls", "application/vnd.ms-excel"], ["xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],
  ["ppt", "application/vnd.ms-powerpoint"], ["epub", "application/epub+zip"], ["rtf", "application/rtf"],
];

export function MimeTypes() {
  const [query, setQuery] = useState("");
  const filtered = mimes.filter(([extension, mime]) => `${extension} ${mime}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="grid gap-5">
      <div className="panel p-5">
        <Field label="Search by extension or type">
          <input className="input" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="png, application/json" />
        </Field>
      </div>
      <div className="panel overflow-hidden">
        <table className="w-full text-[13px]">
          <thead className="bg-surface-2 text-left text-[11.5px] uppercase tracking-[0.05em] text-ink-muted">
            <tr>
              <th className="px-4 py-2 font-medium">Extension</th>
              <th className="px-4 py-2 font-medium">MIME type</th>
              <th className="px-4 py-2 font-medium">Header</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(([extension, mime]) => (
              <tr key={extension} className="border-t border-line">
                <td className="mono px-4 py-2">.{extension}</td>
                <td className="mono px-4 py-2">{mime}</td>
                <td className="mono px-4 py-2 text-ink-muted">Content-Type: {mime}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <p className="px-4 py-6 text-[13.5px] text-ink-muted">Nothing matched that search.</p>}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- git reference */

const gitCommands: [string, string][] = [
  ["git init", "Create a new repository in the current folder."],
  ["git clone <url>", "Copy an existing repository to this machine."],
  ["git status", "Show changed, staged and untracked files."],
  ["git add <file>", "Stage a file for the next commit."],
  ["git add -A", "Stage every change, including deletions."],
  ["git commit -m \"message\"", "Record the staged changes with a message."],
  ["git commit --amend", "Replace the last commit instead of adding a new one."],
  ["git log --oneline", "List commits, one line each."],
  ["git diff", "Show unstaged changes."],
  ["git diff --staged", "Show changes that are already staged."],
  ["git branch", "List local branches."],
  ["git switch -c <branch>", "Create and switch to a new branch."],
  ["git switch <branch>", "Switch to an existing branch."],
  ["git merge <branch>", "Combine another branch into the current one."],
  ["git rebase <branch>", "Replay your commits on top of another branch."],
  ["git pull", "Fetch from the remote and merge."],
  ["git push", "Send your commits to the remote."],
  ["git stash", "Park uncommitted changes for later."],
  ["git stash pop", "Restore the parked changes."],
  ["git restore <file>", "Discard working changes to a file."],
  ["git reset --soft HEAD~1", "Undo the last commit, keeping the changes staged."],
  ["git revert <hash>", "Create a new commit that undoes an earlier one."],
  ["git remote -v", "List configured remotes."],
  ["git tag v1.0.0", "Mark the current commit with a tag."],
  ["git clean -fd", "Remove untracked files and folders."],
];

export function GitReference() {
  const [query, setQuery] = useState("");
  const filtered = gitCommands.filter(([command, description]) => `${command} ${description}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="grid gap-5">
      <div className="panel p-5">
        <Field label="Search commands">
          <input className="input" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="rebase, stash, undo" />
        </Field>
      </div>
      <div className="panel divide-y divide-line">
        {filtered.map(([command, description]) => (
          <div key={command} className="flex flex-wrap items-center gap-3 px-4 py-2.5">
            <code className="mono rounded border border-line bg-surface-2 px-2 py-1 text-[12.5px]">{command}</code>
            <span className="min-w-0 flex-1 text-[13px] text-ink-soft">{description}</span>
            <CopyButton value={command} label="" />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ flexbox lab */

export function FlexboxPlayground() {
  const [direction, setDirection] = useState("row");
  const [justify, setJustify] = useState("flex-start");
  const [align, setAlign] = useState("stretch");
  const [gap, setGap] = useState(8);
  const [wrap, setWrap] = useState("nowrap");

  const css = `display: flex;\nflex-direction: ${direction};\njustify-content: ${justify};\nalign-items: ${align};\nflex-wrap: ${wrap};\ngap: ${gap}px;`;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Direction">
            <select className="select" value={direction} onChange={(event) => setDirection(event.target.value)}>
              {["row", "row-reverse", "column", "column-reverse"].map((value) => (
                <option key={value} value={value}>{value}</option>
              ))}
            </select>
          </Field>
          <Field label="Justify content">
            <select className="select" value={justify} onChange={(event) => setJustify(event.target.value)}>
              {["flex-start", "center", "flex-end", "space-between", "space-around", "space-evenly"].map((value) => (
                <option key={value} value={value}>{value}</option>
              ))}
            </select>
          </Field>
          <Field label="Align items">
            <select className="select" value={align} onChange={(event) => setAlign(event.target.value)}>
              {["stretch", "flex-start", "center", "flex-end", "baseline"].map((value) => (
                <option key={value} value={value}>{value}</option>
              ))}
            </select>
          </Field>
          <Field label="Wrap">
            <select className="select" value={wrap} onChange={(event) => setWrap(event.target.value)}>
              {["nowrap", "wrap", "wrap-reverse"].map((value) => (
                <option key={value} value={value}>{value}</option>
              ))}
            </select>
          </Field>
        </div>
        <Field label={`Gap — ${gap}px`} className="mt-3">
          <input type="range" min={0} max={40} value={gap} onChange={(event) => setGap(Number(event.target.value))} className="w-full accent-[#087f5b]" />
        </Field>
      </div>
      <div className="panel p-5">
        <div
          className="min-h-44 rounded-[var(--radius-panel)] border border-line bg-surface-2 p-3"
          style={{ display: "flex", flexDirection: direction as "row", justifyContent: justify, alignItems: align, flexWrap: wrap as "wrap", gap }}
        >
          {["One", "Two", "Three", "Four"].map((label, index) => (
            <div key={label} className="rounded-md bg-brand px-4 py-3 text-[13px] text-white" style={{ minHeight: index === 1 ? 56 : undefined }}>
              {label}
            </div>
          ))}
        </div>
        <pre className="mono mt-4 overflow-x-auto rounded-lg border border-line bg-surface-2 p-3 text-[12px]">{css}</pre>
        <div className="mt-3">
          <CopyButton value={css} label="Copy CSS" />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ embed builder */

export function EmbedGenerator() {
  const [url, setUrl] = useState("https://www.youtube.com/embed/dQw4w9WgXcQ");
  const [ratio, setRatio] = useState(56.25);
  const [title, setTitle] = useState("Embedded content");
  const [allowFull, setAllowFull] = useState(true);
  const [lazy, setLazy] = useState(true);

  const code = `<div style="position:relative;width:100%;padding-top:${ratio}%">
  <iframe
    src="${url}"
    title="${title}"
    loading="${lazy ? "lazy" : "eager"}"
    style="position:absolute;inset:0;width:100%;height:100%;border:0"
    ${allowFull ? 'allow="accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"' : ""}
    referrerpolicy="strict-origin-when-cross-origin"
  ></iframe>
</div>`;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Field label="Embed URL">
          <input className="input mono" value={url} onChange={(event) => setUrl(event.target.value)} />
        </Field>
        <Field label="Title attribute" className="mt-3" hint="Required for accessibility.">
          <input className="input" value={title} onChange={(event) => setTitle(event.target.value)} />
        </Field>
        <Field label="Aspect ratio" className="mt-3">
          <select className="select" value={ratio} onChange={(event) => setRatio(Number(event.target.value))}>
            <option value={56.25}>16:9</option>
            <option value={75}>4:3</option>
            <option value={100}>1:1</option>
            <option value={177.78}>9:16</option>
          </select>
        </Field>
        <div className="mt-3 grid gap-2">
          <label className="flex items-center gap-2.5 text-[13.5px]">
            <input type="checkbox" className="h-4 w-4 accent-[#087f5b]" checked={allowFull} onChange={(event) => setAllowFull(event.target.checked)} />
            Allow fullscreen and autoplay
          </label>
          <label className="flex items-center gap-2.5 text-[13.5px]">
            <input type="checkbox" className="h-4 w-4 accent-[#087f5b]" checked={lazy} onChange={(event) => setLazy(event.target.checked)} />
            Load lazily
          </label>
        </div>
      </div>
      <div className="panel p-5">
        <pre className="mono overflow-auto rounded-lg border border-line bg-surface-2 p-3 text-[11.5px]">{code}</pre>
        <div className="mt-3">
          <CopyButton value={code} label="Copy embed code" />
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- times table */

export function TimesTable() {
  const [size, setSize] = useState(12);
  const [highlight, setHighlight] = useState<number | null>(5);

  return (
    <div className="panel p-5">
      <div className="flex flex-wrap items-center gap-4">
        <Field label={`Grid up to ${size} × ${size}`}>
          <input type="range" min={5} max={20} value={size} onChange={(event) => setSize(Number(event.target.value))} className="w-56 accent-[#087f5b]" />
        </Field>
        <div className="flex flex-wrap gap-1.5">
          {[3, 4, 6, 7, 8, 9].map((value) => (
            <button key={value} type="button" className={`chip ${highlight === value ? "chip-active" : ""}`} onClick={() => setHighlight(value)}>
              {value}×
            </button>
          ))}
          <button type="button" className="chip" onClick={() => setHighlight(null)}>
            Clear
          </button>
        </div>
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="mono border-collapse text-[12px]">
          <thead>
            <tr>
              <th className="sticky left-0 bg-surface px-2 py-1 text-ink-muted">×</th>
              {Array.from({ length: size }, (_, index) => index + 1).map((value) => (
                <th key={value} className={`px-2 py-1 ${highlight === value ? "text-brand" : "text-ink-muted"}`}>{value}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: size }, (_, rowIndex) => rowIndex + 1).map((row) => (
              <tr key={row}>
                <th className={`sticky left-0 bg-surface px-2 py-1 text-left ${highlight === row ? "text-brand" : "text-ink-muted"}`}>{row}</th>
                {Array.from({ length: size }, (_, columnIndex) => columnIndex + 1).map((column) => (
                  <td
                    key={column}
                    className={`border border-line px-2 py-1 text-center ${highlight === row || highlight === column ? "bg-brand-tint text-brand" : ""}`}
                  >
                    {row * column}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- list tools */

export function ListShuffler() {
  const [input, setInput] = useState("Design the layout\nWrite the copy\nBuild the page\nReview on mobile\nShip it");
  const [output, setOutput] = useState("");

  const lines = input.split("\n").filter((line) => line.trim());

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Field label="Your list" hint="One item per line.">
          <textarea className="textarea h-48 font-sans text-[14px]" value={input} onChange={(event) => setInput(event.target.value)} />
        </Field>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              const copy = [...lines];
              for (let i = copy.length - 1; i > 0; i -= 1) {
                const j = Math.floor(Math.random() * (i + 1));
                [copy[i], copy[j]] = [copy[j], copy[i]];
              }
              setOutput(copy.join("\n"));
            }}
          >
            Shuffle
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setOutput([...new Set(lines)].join("\n"))}>
            Remove duplicates
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setOutput([...lines].sort((a, b) => a.localeCompare(b)).join("\n"))}>
            Sort A–Z
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setOutput([...lines].sort((a, b) => b.localeCompare(a)).join("\n"))}>
            Sort Z–A
          </button>
        </div>
        <p className="mono mt-3 text-[12px] text-ink-muted">{lines.length} items</p>
      </div>
      <div className="panel p-5">
        <Field label="Result">
          <textarea className="textarea h-48 font-sans text-[14px]" value={output} readOnly />
        </Field>
        <div className="mt-3">
          <CopyButton value={output} label="Copy list" />
        </div>
      </div>
    </div>
  );
}

export function TeamGenerator() {
  const [names, setNames] = useState("Ada\nGrace\nAlan\nKatherine\nLinus\nMargaret\nDonald\nBarbara");
  const [teams, setTeams] = useState(2);
  const [result, setResult] = useState<string[][]>([]);

  function split() {
    const list = names.split("\n").map((name) => name.trim()).filter(Boolean);
    const shuffled = [...list].sort(() => Math.random() - 0.5);
    const groups: string[][] = Array.from({ length: Math.max(1, teams) }, () => []);
    shuffled.forEach((name, index) => groups[index % groups.length].push(name));
    setResult(groups);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Field label="Names" hint="One per line.">
          <textarea className="textarea h-48 font-sans text-[14px]" value={names} onChange={(event) => setNames(event.target.value)} />
        </Field>
        <div className="mt-3 flex items-end gap-3">
          <Field label="Teams">
            <input className="input mono w-24" value={teams} onChange={(event) => setTeams(Number(event.target.value) || 1)} inputMode="numeric" />
          </Field>
          <button type="button" className="btn btn-primary" onClick={split}>
            <Icon name="target" size={15} />
            Make teams
          </button>
        </div>
      </div>
      <div className="panel p-5">
        {result.length > 0 ? (
          <div className="grid gap-3">
            {result.map((team, index) => (
              <div key={index} className="rounded-lg border border-line px-3 py-2">
                <p className="text-[12.5px] font-medium text-ink-muted">Team {index + 1}</p>
                <p className="mt-1 text-[13.5px]">{team.join(" · ") || "—"}</p>
              </div>
            ))}
          </div>
        ) : (
          <Notice>Add names and press Make teams. Groups are balanced to within one person.</Notice>
        )}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- read aloud */

export function ReadAloud() {
  const [text, setText] = useState("Driflare is a collection of practical tools for everyday work.");
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [voiceName, setVoiceName] = useState("");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [speaking, setSpeaking] = useState(false);
  const utter = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    const load = () => {
      const list = window.speechSynthesis.getVoices();
      if (list.length) {
        setVoices(list);
        setVoiceName((current) => current || list[0].name);
      }
    };
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", load);
      window.speechSynthesis.cancel();
    };
  }, []);

  function speak() {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = voices.find((item) => item.name === voiceName);
    if (voice) utterance.voice = voice;
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.onend = () => setSpeaking(false);
    utter.current = utterance;
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Field label="Text to read">
          <textarea className="textarea h-48 font-sans text-[14.5px]" value={text} onChange={(event) => setText(event.target.value)} />
        </Field>
        <p className="mono mt-2 text-[12px] text-ink-muted">{text.trim() ? text.trim().split(/\s+/).length : 0} words</p>
      </div>
      <div className="panel p-5">
        <Field label="Voice">
          <select className="select" value={voiceName} onChange={(event) => setVoiceName(event.target.value)}>
            {voices.length === 0 && <option value="">Using the system default</option>}
            {voices.map((voice) => (
              <option key={voice.name} value={voice.name}>
                {voice.name} ({voice.lang})
              </option>
            ))}
          </select>
        </Field>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <Field label={`Speed — ${rate.toFixed(1)}×`}>
            <input type="range" min={0.5} max={2} step={0.1} value={rate} onChange={(event) => setRate(Number(event.target.value))} className="w-full accent-[#087f5b]" />
          </Field>
          <Field label={`Pitch — ${pitch.toFixed(1)}`}>
            <input type="range" min={0.5} max={2} step={0.1} value={pitch} onChange={(event) => setPitch(Number(event.target.value))} className="w-full accent-[#087f5b]" />
          </Field>
        </div>
        <div className="mt-4 flex gap-2">
          <button type="button" className="btn btn-primary" onClick={speak} disabled={!text.trim()}>
            <Icon name="play" size={15} />
            Read aloud
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              window.speechSynthesis.cancel();
              setSpeaking(false);
            }}
          >
            <Icon name="pause" size={15} />
            Stop
          </button>
        </div>
        {speaking && <p className="mt-3 text-[13px] text-ink-muted">Reading… your browser handles the speech locally.</p>}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ password strength */

export function PasswordStrength() {
  const [password, setPassword] = useState("");

  const analysis = useMemo(() => {
    const sets = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].filter((regex) => regex.test(password)).length;
    const pool = [26, 26, 10, 33].filter((_, index) => [/[a-z]/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/][index].test(password)).reduce((sum, size) => sum + size, 0);
    const entropy = password.length * Math.log2(Math.max(pool, 1));
    const guesses = Math.pow(2, entropy);
    const perSecond = 1e10;
    const seconds = guesses / perSecond;
    const common = ["password", "qwerty", "123456", "letmein", "welcome", "admin", "iloveyou", "dragon"].some((word) => password.toLowerCase().includes(word));
    return { sets, entropy, seconds, common };
  }, [password]);

  const label = analysis.common
    ? "Common password"
    : analysis.entropy > 90
      ? "Very strong"
      : analysis.entropy > 65
        ? "Strong"
        : analysis.entropy > 45
          ? "Reasonable"
          : "Weak";

  function human(seconds: number) {
    if (!Number.isFinite(seconds)) return "—";
    if (seconds < 1) return "instantly";
    if (seconds < 60) return `${Math.round(seconds)} seconds`;
    if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
    if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
    if (seconds < 31536000) return `${Math.round(seconds / 86400)} days`;
    return `${Math.round(seconds / 31536000).toLocaleString()} years`;
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Field label="Password to check" hint="Checked in your browser. Nothing is sent or stored.">
          <input className="input mono" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="off" />
        </Field>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Stat label="Length" value={password.length} />
          <Stat label="Character types" value={`${analysis.sets} of 4`} />
        </div>
      </div>
      <div className="panel p-5">
        <Notice tone={analysis.common || analysis.entropy < 45 ? "warn" : "success"}>
          <span className="font-medium">{label}.</span>{" "}
          {analysis.common
            ? "This contains a well-known password fragment."
            : `Estimated at ${Math.round(analysis.entropy)} bits of entropy.`}
        </Notice>
        <div className="mt-4 grid gap-3">
          <Stat label="Offline guesses needed" value={Math.round(analysis.entropy)} sub="bits" />
          <Stat label="Time to crack" value={human(analysis.seconds)} sub="at 10 billion guesses per second" />
        </div>
      </div>
    </div>
  );
}
