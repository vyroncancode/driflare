"use client";

import { useMemo, useState } from "react";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { CopyButton, Field, Notice, Segmented, Stat } from "@/components/ui";
import { Icon } from "@/components/icons";
import { pdfBlob } from "@/lib/pdf";
import { downloadBlob } from "@/lib/pdf";

const words = (text: string) => (text.trim() ? text.trim().split(/\s+/).length : 0);
const sentences = (text: string) => text.split(/[.!?]+(?:\s|$)/).filter((part) => part.trim()).length || 0;
const syllables = (word: string) => {
  const clean = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!clean) return 0;
  const groups = clean.match(/[aeiouy]+/g);
  const count = groups ? groups.length : 1;
  return clean.endsWith("e") && count > 1 ? count - 1 : count;
};

/* ------------------------------------------------------------ readability */

export function ReadabilityChecker() {
  const [text, setText] = useState("");

  const stats = useMemo(() => {
    const w = words(text);
    const s = sentences(text);
    const syl = text.split(/\s+/).reduce((sum, word) => sum + syllables(word), 0);
    const ease = w && s ? 206.835 - 1.015 * (w / s) - 84.6 * (syl / w) : 0;
    const grade = w && s ? 0.39 * (w / s) + 11.8 * (syl / w) - 15.59 : 0;
    const longSentences = text.split(/[.!?]+/).filter((part) => words(part) > 25).length;
    const averageSentence = s ? w / s : 0;
    return { w, s, ease, grade, longSentences, averageSentence, syllablesPerWord: w ? syl / w : 0 };
  }, [text]);

  const label =
    stats.ease >= 80 ? "Very easy" : stats.ease >= 60 ? "Plain English" : stats.ease >= 50 ? "Fairly difficult" : stats.ease >= 30 ? "Difficult" : "Very difficult";

  return (
    <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
      <div className="panel p-5">
        <Field label="Your text">
          <textarea className="textarea h-80 font-sans text-[14.5px]" value={text} onChange={(event) => setText(event.target.value)} placeholder="Paste an article, essay or email." />
        </Field>
      </div>
      <div className="panel p-5">
        <div className="grid grid-cols-2 gap-3">
          <Stat label="Flesch reading ease" value={stats.w ? stats.ease.toFixed(0) : "—"} sub={stats.w ? label : undefined} />
          <Stat label="Grade level" value={stats.w ? stats.grade.toFixed(1) : "—"} />
          <Stat label="Words per sentence" value={stats.w ? stats.averageSentence.toFixed(1) : "—"} />
          <Stat label="Long sentences" value={stats.w ? stats.longSentences : "—"} sub="over 25 words" />
        </div>
        <div className="mt-4">
          <Notice tone={stats.ease >= 60 || !stats.w ? "info" : "warn"}>
            {stats.w
              ? `Average syllables per word: ${stats.syllablesPerWord.toFixed(2)}. ${
                  stats.longSentences > 0
                    ? `${stats.longSentences} sentence${stats.longSentences === 1 ? "" : "s"} could be split for clarity.`
                    : "Sentence lengths look comfortable."
                }`
              : "Paste text to see readability scores."}
          </Notice>
        </div>
        <p className="mt-3 text-[12.5px] leading-relaxed text-ink-muted">
          Flesch reading ease is a formula, not a verdict. Aim for 60 or above for general
          audiences and 30–50 for academic writing.
        </p>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------- writing checks */

export function GrammarLinter() {
  const [text, setText] = useState("");

  const issues = useMemo(() => {
    const found: { type: string; detail: string; tone: "warn" | "error" | "info" }[] = [];
    if (!text.trim()) return found;
    if (/ {2,}/.test(text)) found.push({ type: "Double spaces", detail: `${(text.match(/ {2,}/g) ?? []).length} places with more than one space.`, tone: "info" });
    if (/\s+[,.!?;:]/.test(text)) found.push({ type: "Space before punctuation", detail: "Remove the space before commas and full stops.", tone: "warn" });
    if (/[a-z]\.[A-Z]/.test(text)) found.push({ type: "Missing space after a full stop", detail: "Add a space between sentences.", tone: "warn" });
    if (/\b(\w+)\s+\1\b/i.test(text)) found.push({ type: "Repeated word", detail: `“${/\b(\w+)\s+\1\b/i.exec(text)?.[1]}” appears twice in a row.`, tone: "error" });
    const sentences = text.split(/(?<=[.!?])\s+/).filter(Boolean);
    const long = sentences.filter((sentence) => words(sentence) > 28);
    if (long.length) found.push({ type: "Long sentences", detail: `${long.length} sentence${long.length === 1 ? "" : "s"} over 28 words.`, tone: "info" });
    const passive = sentences.filter((sentence) => /\b(was|were|is|are|been|being)\b\s+\w+ed\b/i.test(sentence));
    if (passive.length) found.push({ type: "Possible passive voice", detail: `${passive.length} sentence${passive.length === 1 ? "" : "s"} may read more directly in the active voice.`, tone: "info" });
    if (/!{2,}/.test(text)) found.push({ type: "Multiple exclamation marks", detail: "One is usually enough.", tone: "info" });
    const firstPerson = (text.match(/\bI\b/g) ?? []).length;
    if (firstPerson > 8) found.push({ type: "Frequent first person", detail: `“I” appears ${firstPerson} times. Check whether the tone fits the audience.`, tone: "info" });
    if (/\s+$/.test(text)) found.push({ type: "Trailing whitespace", detail: "The text ends with spaces or new lines.", tone: "info" });
    if (text.includes("  ") === false && /\bteh\b|\brecieve\b|\bseperate\b|\boccured\b/i.test(text)) found.push({ type: "Likely spelling slip", detail: "One of teh, recieve, seperate or occured appears.", tone: "error" });
    return found;
  }, [text]);

  return (
    <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
      <div className="panel p-5">
        <Field label="Text to check">
          <textarea className="textarea h-80 font-sans text-[14.5px]" value={text} onChange={(event) => setText(event.target.value)} placeholder="Paste the text you want to review." />
        </Field>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setText(text.replace(/ {2,}/g, " ").replace(/\s+([,.!?;:])/g, "$1").replace(/([.!?])([A-Z])/g, "$1 $2").trim())}
          >
            Fix spacing issues
          </button>
          <CopyButton value={text} label="Copy text" />
        </div>
      </div>
      <div className="panel p-5">
        <h2 className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">
          {issues.length} suggestion{issues.length === 1 ? "" : "s"}
        </h2>
        <ul className="mt-3 grid gap-2">
          {issues.map((issue) => (
            <li key={issue.type} className="rounded-lg border border-line px-3 py-2.5">
              <p className="text-[13.5px] font-medium">{issue.type}</p>
              <p className="mt-0.5 text-[12.5px] text-ink-muted">{issue.detail}</p>
            </li>
          ))}
          {issues.length === 0 && (
            <li className="text-[13.5px] text-ink-muted">
              {text.trim() ? "No rule-based issues found. This is not a full grammar guarantee." : "Paste text to check it."}
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}

/* --------------------------------------------------------- email signature */

export function EmailSignature() {
  const [name, setName] = useState("John Doe");
  const [role, setRole] = useState("Product Designer");
  const [company, setCompany] = useState("Driflare");
  const [email, setEmail] = useState("hello@driflare.com");
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState("https://driflare.com");
  const [accent, setAccent] = useState("#087f5b");
  const [compact, setCompact] = useState(false);

  const html = `<table cellpadding="0" cellspacing="0" style="font-family:Inter,Arial,sans-serif;font-size:13px;color:#111;border-collapse:collapse">
  <tr>
    <td style="padding-right:14px;border-right:3px solid ${accent}">
      <strong style="font-size:15px;display:block">${name || "Your name"}</strong>
      <span style="color:#555;display:block">${role}${role && company ? " · " : ""}${company}</span>
      ${compact ? "" : `<span style="color:#555;display:block;margin-top:6px">${email}</span>`}
      ${!compact && phone ? `<span style="color:#555;display:block">${phone}</span>` : ""}
      ${!compact && website ? `<a href="${website}" style="color:${accent};text-decoration:none">${website.replace(/^https?:\/\//, "")}</a>` : ""}
    </td>
  </tr>
</table>`;

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
      <div className="panel p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name">
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="Role">
            <input className="input" value={role} onChange={(e) => setRole(e.target.value)} />
          </Field>
          <Field label="Company">
            <input className="input" value={company} onChange={(e) => setCompany(e.target.value)} />
          </Field>
          <Field label="Email">
            <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Field label="Phone (optional)">
            <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </Field>
          <Field label="Website">
            <input className="input" value={website} onChange={(e) => setWebsite(e.target.value)} />
          </Field>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-[13px]">
            Accent
            <input type="color" className="h-8 w-12 rounded border border-line" value={accent} onChange={(e) => setAccent(e.target.value)} />
          </label>
          <label className="flex items-center gap-2.5 text-[13.5px]">
            <input type="checkbox" className="h-4 w-4 accent-[#087f5b]" checked={compact} onChange={(e) => setCompact(e.target.checked)} />
            Compact layout
          </label>
        </div>
      </div>
      <div className="panel p-5">
        <h2 className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Preview</h2>
        <div className="mt-3 rounded-lg border border-line bg-white p-4 text-[13px] text-black">
          <table cellPadding={0} cellSpacing={0} style={{ borderCollapse: "collapse" }}>
            <tbody>
              <tr>
                <td style={{ paddingRight: 14, borderRight: `3px solid ${accent}` }}>
                  <strong style={{ fontSize: 15, display: "block" }}>{name || "Your name"}</strong>
                  <span style={{ color: "#555", display: "block" }}>
                    {role}
                    {role && company ? " · " : ""}
                    {company}
                  </span>
                  {!compact && <span style={{ color: "#555", display: "block", marginTop: 6 }}>{email}</span>}
                  {!compact && phone && <span style={{ color: "#555", display: "block" }}>{phone}</span>}
                  {!compact && website && (
                    <a href={website} style={{ color: accent }} rel="noreferrer">
                      {website.replace(/^https?:\/\//, "")}
                    </a>
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <CopyButton value={html} label="Copy HTML signature" />
          <CopyButton
            value={`${name}\n${role} · ${company}\n${email}${phone ? `\n${phone}` : ""}${website ? `\n${website}` : ""}`}
            label="Copy plain text"
          />
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- PDF base */

async function buildPdf(title: string, lines: { text: string; bold?: boolean; gap?: number }[]) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const pageSize: [number, number] = [595.28, 841.89];
  const margin = 56;
  let page = doc.addPage(pageSize);
  let y = pageSize[1] - margin;
  doc.setProducer("Driflare");

  const wrap = (text: string, size: number, active = font) => {
    const output: string[] = [];
    for (const paragraph of text.split("\n")) {
      let line = "";
      for (const word of paragraph.split(/\s+/)) {
        const candidate = line ? `${line} ${word}` : word;
        if (active.widthOfTextAtSize(candidate, size) > pageSize[0] - margin * 2 && line) {
          output.push(line);
          line = word;
        } else {
          line = candidate;
        }
      }
      output.push(line);
    }
    return output;
  };

  const write = (text: string, size: number, active = font, colour = rgb(0.1, 0.12, 0.11)) => {
    for (const line of wrap(text, size, active)) {
      if (y < margin + size * 2) {
        page = doc.addPage(pageSize);
        y = pageSize[1] - margin;
      }
      page.drawText(line, { x: margin, y, size, font: active, color: colour });
      y -= size * 1.5;
    }
  };

  write(title, 22, bold);
  y -= 4;
  for (const line of lines) {
    if (line.gap) y -= line.gap;
    write(line.text, 11.5, line.bold ? bold : font);
  }
  return pdfBlob(await doc.save());
}

function PdfDownload({ blob, filename }: { blob: Blob | null; filename: string }) {
  if (!blob) return null;
  return (
    <button type="button" className="btn btn-primary mt-4" onClick={() => downloadBlob(blob, filename)}>
      <Icon name="download" size={15} />
      Download {filename}
    </button>
  );
}

/* ------------------------------------------------------------------ resume */

export function ResumeBuilder() {
  const [name, setName] = useState("John Doe");
  const [headline, setHeadline] = useState("Product designer · London");
  const [email, setEmail] = useState("you@example.com");
  const [summary, setSummary] = useState("Designer with six years of experience shipping tools used by non-technical people.");
  const [experience, setExperience] = useState("Senior Designer — Driflare (2022–present)\nLed the redesign of the document tools and the design system.\n\nDesigner — Studio North (2019–2022)\nWorked on brand and product for consumer apps.");
  const [education, setEducation] = useState("BA Graphic Design — University of the Arts London, 2018");
  const [skills, setSkills] = useState("Product design, design systems, HTML and CSS, user research");
  const [blob, setBlob] = useState<Blob | null>(null);
  const [busy, setBusy] = useState(false);

  async function build() {
    setBusy(true);
    const lines = [
      { text: headline, bold: false },
      { text: `${email}${skills ? "" : ""}`, gap: 6 },
      { text: "PROFILE", bold: true, gap: 6 },
      { text: summary },
      { text: "EXPERIENCE", bold: true, gap: 10 },
      { text: experience },
      { text: "EDUCATION", bold: true, gap: 10 },
      { text: education },
      { text: "SKILLS", bold: true, gap: 10 },
      { text: skills },
    ];
    setBlob(await buildPdf(name || "Resume", lines));
    setBusy(false);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name">
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="Headline">
            <input className="input" value={headline} onChange={(e) => setHeadline(e.target.value)} />
          </Field>
        </div>
        <Field label="Email" className="mt-3">
          <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="Profile" className="mt-3">
          <textarea className="textarea h-20 font-sans text-[14px]" value={summary} onChange={(e) => setSummary(e.target.value)} />
        </Field>
        <Field label="Experience" className="mt-3" hint="One role per paragraph. The first line of each is set in normal weight.">
          <textarea className="textarea h-32 font-sans text-[14px]" value={experience} onChange={(e) => setExperience(e.target.value)} />
        </Field>
        <Field label="Education" className="mt-3">
          <textarea className="textarea h-16 font-sans text-[14px]" value={education} onChange={(e) => setEducation(e.target.value)} />
        </Field>
        <Field label="Skills" className="mt-3">
          <input className="input" value={skills} onChange={(e) => setSkills(e.target.value)} />
        </Field>
        <button type="button" className="btn btn-primary mt-4" disabled={busy} onClick={() => void build()}>
          <Icon name="file" size={15} />
          {busy ? "Building…" : "Build resume PDF"}
        </button>
        <PdfDownload blob={blob} filename="resume.pdf" />
      </div>
      <div className="panel p-5">
        <h2 className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Preview</h2>
        <div className="mt-3 rounded-lg border border-line bg-white p-6 text-[12px] leading-relaxed text-black">
          <p className="text-[20px] font-semibold">{name || "Your name"}</p>
          <p className="text-[12px] text-neutral-600">{headline}</p>
          <p className="text-[12px] text-neutral-600">{email}</p>
          <p className="mt-4 text-[10px] font-semibold uppercase tracking-wide">Profile</p>
          <p className="text-neutral-700">{summary}</p>
          <p className="mt-3 text-[10px] font-semibold uppercase tracking-wide">Experience</p>
          <p className="whitespace-pre-line text-neutral-700">{experience}</p>
          <p className="mt-3 text-[10px] font-semibold uppercase tracking-wide">Education</p>
          <p className="text-neutral-700">{education}</p>
          <p className="mt-3 text-[10px] font-semibold uppercase tracking-wide">Skills</p>
          <p className="text-neutral-700">{skills}</p>
        </div>
        <p className="mt-3 text-[12.5px] text-ink-muted">
          Exported as a text-based PDF: selectable, searchable and small. Nothing leaves your browser.
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ cover letter */

export function CoverLetterBuilder() {
  const [name, setName] = useState("John Doe");
  const [contact, setContact] = useState("you@example.com · +44 20 7946 0958");
  const [company, setCompany] = useState("Northwind Ltd");
  const [role, setRole] = useState("Product Designer");
  const [manager, setManager] = useState("Hiring Manager");
  const [body, setBody] = useState(
    "I am applying for the Product Designer role at Northwind Ltd. Over the past six years I have designed tools that non-technical people use every day, most recently at Driflare, where I led the document suite from concept to launch.\n\nWhat draws me to Northwind is the focus on clarity over novelty. I would like to bring the same discipline to your team, starting with the onboarding experience I read about in your last release.",
  );
  const [blob, setBlob] = useState<Blob | null>(null);

  async function build() {
    setBlob(
      await buildPdf(
        `Cover letter — ${role || "Application"}`,
        [
          { text: name, bold: true },
          { text: contact },
          { text: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }), gap: 12 },
          { text: `Dear ${manager || "Hiring Manager"},` },
          { text: body, gap: 6 },
          { text: "Yours sincerely,", gap: 8 },
          { text: name },
        ],
      ),
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Your name">
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="Contact line">
            <input className="input" value={contact} onChange={(e) => setContact(e.target.value)} />
          </Field>
          <Field label="Company">
            <input className="input" value={company} onChange={(e) => setCompany(e.target.value)} />
          </Field>
          <Field label="Role">
            <input className="input" value={role} onChange={(e) => setRole(e.target.value)} />
          </Field>
          <Field label="Addressed to">
            <input className="input" value={manager} onChange={(e) => setManager(e.target.value)} />
          </Field>
        </div>
        <Field label="Letter" className="mt-3" hint="Leave a blank line between paragraphs.">
          <textarea className="textarea h-40 font-sans text-[14px]" value={body} onChange={(e) => setBody(e.target.value)} />
        </Field>
        <button type="button" className="btn btn-primary mt-4" onClick={() => void build()}>
          <Icon name="file" size={15} />
          Build cover letter PDF
        </button>
        <PdfDownload blob={blob} filename="cover-letter.pdf" />
      </div>
      <div className="panel p-5">
        <h2 className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Preview</h2>
        <div className="mt-3 rounded-lg border border-line bg-white p-6 text-[12px] leading-relaxed text-black">
          <p className="font-semibold">{name}</p>
          <p className="text-neutral-600">{contact}</p>
          <p className="mt-4 text-neutral-500">{new Date().toLocaleDateString("en-GB")}</p>
          <p className="mt-3">Dear {manager || "Hiring Manager"},</p>
          <p className="mt-2 whitespace-pre-line">{body}</p>
          <p className="mt-4">Yours sincerely,</p>
          <p className="mt-3 font-medium">{name}</p>
        </div>
        <p className="mt-3 text-[12.5px] text-ink-muted">
          The company field is here so you can tailor the letter; it is not printed in the heading.
        </p>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- markdown */

export function MarkdownPreview() {
  const [text, setText] = useState("# Driflare notes\n\nA short **Markdown** sample with a [link](https://driflare.com).\n\n- Works without an account\n- Tables, lists and code\n\n```\nnpm run build\n```");

  const html = useMemo(() => {
    const escape = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const inline = (value: string) =>
      escape(value)
        .replace(/`([^`]+)`/g, "<code class='rounded bg-surface-3 px-1 py-0.5 text-[12.5px]'>$1</code>")
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
        .replace(/\*([^*]+)\*/g, "<em>$1</em>")
        .replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, "<a class='text-brand underline' href='$2' target='_blank' rel='noopener noreferrer'>$1</a>");
    const lines = text.split("\n");
    const out: string[] = [];
    let inList = false;
    let inCode = false;
    for (const line of lines) {
      if (line.startsWith("```")) {
        inCode = !inCode;
        out.push(inCode ? "<pre class='rounded-lg bg-surface-2 border border-line p-3 text-[12.5px] overflow-x-auto'><code>" : "</code></pre>");
        continue;
      }
      if (inCode) {
        out.push(`${escape(line)}\n`);
        continue;
      }
      const listItem = /^[-*]\s+(.*)$/.exec(line);
      if (listItem) {
        if (!inList) {
          out.push("<ul class='list-disc pl-5 space-y-1'>");
          inList = true;
        }
        out.push(`<li>${inline(listItem[1])}</li>`);
        continue;
      }
      if (inList) {
        out.push("</ul>");
        inList = false;
      }
      if (!line.trim()) continue;
      const heading = /^(#{1,4})\s+(.*)$/.exec(line);
      if (heading) {
        const level = heading[1].length;
        const size = level === 1 ? "text-[22px]" : level === 2 ? "text-[18px]" : "text-[15.5px]";
        out.push(`<h${level} class="heading ${size} mt-4 mb-2">${inline(heading[2])}</h${level}>`);
        continue;
      }
      out.push(`<p class="my-2 leading-relaxed">${inline(line)}</p>`);
    }
    if (inList) out.push("</ul>");
    return out.join("");
  }, [text]);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Field label="Markdown">
          <textarea className="textarea h-80 text-[13px]" value={text} onChange={(event) => setText(event.target.value)} spellCheck={false} />
        </Field>
        <p className="mono mt-2 text-[12px] text-ink-muted">{words(text)} words</p>
      </div>
      <div className="panel p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Rendered</h2>
          <CopyButton value={html} label="Copy HTML" />
        </div>
        <div className="mt-3 max-h-80 overflow-y-auto text-[14px] text-ink-soft" dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------- slug */

export function SlugGenerator() {
  const [text, setText] = useState("How to compress a PDF without losing quality");
  const [separator, setSeparator] = useState("-");
  const [lower, setLower] = useState(true);

  const slug = useMemo(() => {
    let value = text
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^\p{L}\p{N}]+/gu, separator)
      .replace(new RegExp(`^${separator}+|${separator}+$`, "g"), "");
    if (lower) value = value.toLowerCase();
    return value;
  }, [text, separator, lower]);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Field label="Title or phrase">
          <input className="input" value={text} onChange={(event) => setText(event.target.value)} />
        </Field>
        <Field label="Separator" className="mt-3">
          <Segmented
            ariaLabel="Separator"
            value={separator}
            onChange={setSeparator}
            options={[
              { value: "-", label: "Hyphen" },
              { value: "_", label: "Underscore" },
              { value: "", label: "None" },
            ]}
          />
        </Field>
        <label className="mt-3 flex items-center gap-2.5 text-[13.5px]">
          <input type="checkbox" className="h-4 w-4 accent-[#087f5b]" checked={lower} onChange={(event) => setLower(event.target.checked)} />
          Lowercase
        </label>
      </div>
      <div className="panel flex flex-col justify-center gap-3 p-5">
        <p className="mono break-all text-[18px]">{slug || "—"}</p>
        <div className="flex flex-wrap gap-2">
          <CopyButton value={slug} label="Copy slug" />
          <CopyButton value={`https://driflare.com/${slug}`} label="Copy full URL" />
        </div>
        <Notice>
          Lowercase words separated by hyphens are the most readable and the least likely to break in
          a link.
        </Notice>
      </div>
    </div>
  );
}
