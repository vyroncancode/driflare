"use client";

import { useMemo, useState } from "react";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { CopyButton, Field, Notice, Stat } from "@/components/ui";
import { Icon } from "@/components/icons";
import { pdfBlob, downloadBlob } from "@/lib/pdf";
import { ImagePicker, ResultDownload, renderCanvas, useLoadedImage } from "./image-kit";

/* ------------------------------------------------------------ essay outline */

export function EssayOutline() {
  const [topic, setTopic] = useState("Remote work and team culture");
  const [thesis, setThesis] = useState("Remote teams keep stronger documentation habits, which improves continuity.");
  const [points, setPoints] = useState("Documentation becomes a shared asset\nMeetings become shorter and more deliberate\nOnboarding depends on written context");
  const [counter, setCounter] = useState("Informal conversation is harder to replace, and some teams lose social cohesion.");

  const outline = [
    `Topic: ${topic}`,
    `Thesis: ${thesis}`,
    "",
    "1. Introduction",
    "   - Hook: a concrete example or statistic",
    `   - Context: ${topic}`,
    `   - Thesis: ${thesis}`,
    "",
    ...points
      .split("\n")
      .filter(Boolean)
      .flatMap((point, index) => [
        `${index + 2}. Point: ${point}`,
        "   - Explanation in your own words",
        "   - Evidence: quote, data or example",
        "   - Link back to the thesis",
        "",
      ]),
    `${points.split("\n").filter(Boolean).length + 2}. Counter-argument`,
    `   - Acknowledge: ${counter}`,
    "   - Respond with evidence or a limit on the claim",
    "",
    `${points.split("\n").filter(Boolean).length + 3}. Conclusion`,
    "   - Restate the thesis in new words",
    "   - Summarise the strongest two points",
    "   - Finish with the consequence or next question",
  ].join("\n");

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Field label="Topic">
          <input className="input" value={topic} onChange={(event) => setTopic(event.target.value)} />
        </Field>
        <Field label="Thesis statement" className="mt-3">
          <textarea className="textarea h-16 font-sans text-[14px]" value={thesis} onChange={(event) => setThesis(event.target.value)} />
        </Field>
        <Field label="Main points" className="mt-3" hint="One per line.">
          <textarea className="textarea h-28 font-sans text-[14px]" value={points} onChange={(event) => setPoints(event.target.value)} />
        </Field>
        <Field label="Counter-argument" className="mt-3">
          <textarea className="textarea h-16 font-sans text-[14px]" value={counter} onChange={(event) => setCounter(event.target.value)} />
        </Field>
      </div>
      <div className="panel p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Outline</h2>
          <CopyButton value={outline} label="Copy outline" />
        </div>
        <pre className="mono mt-3 max-h-[420px] overflow-auto whitespace-pre-wrap rounded-lg border border-line bg-surface-2 p-3 text-[12.5px] leading-relaxed">{outline}</pre>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------- name generator */

const firstParts = ["North", "Silver", "Quiet", "Bright", "Deep", "Clear", "Open", "East", "True", "Wide"];
const secondParts = ["field", "line", "harbour", "stone", "grove", "work", "ridge", "point", "bay", "path"];

export function NameGenerator() {
  const [count, setCount] = useState(8);
  const [style, setStyle] = useState<"project" | "character">("project");
  const [names, setNames] = useState<string[]>([]);

  function generate() {
    const out = Array.from({ length: count }, () =>
      style === "project"
        ? `${firstParts[Math.floor(Math.random() * firstParts.length)]}${secondParts[Math.floor(Math.random() * secondParts.length)].toLowerCase()}`
        : `${firstParts[Math.floor(Math.random() * firstParts.length)]} ${["Ada", "Emil", "Rosa", "Kai", "Nadia", "Milo", "Iris", "Owen"][Math.floor(Math.random() * 8)]}`,
    );
    setNames([...new Set(out)]);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Field label="What are you naming?">
          <select className="select" value={style} onChange={(event) => setStyle(event.target.value as typeof style)}>
            <option value="project">Projects and products</option>
            <option value="character">Characters</option>
          </select>
        </Field>
        <Field label={`How many — ${count}`} className="mt-4">
          <input type="range" min={3} max={24} value={count} onChange={(event) => setCount(Number(event.target.value))} className="w-full accent-[#087f5b]" />
        </Field>
        <button type="button" className="btn btn-primary mt-4" onClick={generate}>
          <Icon name="refresh" size={15} />
          Generate names
        </button>
        <p className="mt-3 text-[12.5px] text-ink-muted">Placeholder names only — check trademarks before using one commercially.</p>
      </div>
      <div className="panel p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Suggestions</h2>
          {names.length > 0 && <CopyButton value={names.join("\n")} label="Copy all" />}
        </div>
        <ul className="mt-3 grid grid-cols-2 gap-2">
          {names.map((name) => (
            <li key={name} className="rounded-md border border-line bg-surface-2 px-2.5 py-2 text-[13px]">{name}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------- acronym */

export function AcronymGenerator() {
  const [phrase, setPhrase] = useState("Useful tools real solutions");

  const acronym = phrase
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.replace(/[^A-Za-z]/g, "").charAt(0).toUpperCase())
    .join("");

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Field label="Phrase">
          <input className="input" value={phrase} onChange={(event) => setPhrase(event.target.value)} />
        </Field>
        <Field label="Words" className="mt-3">
          <div className="flex flex-wrap gap-1.5">
            {phrase.split(/\s+/).filter(Boolean).map((word, index) => (
              <span key={`${word}-${index}`} className="chip">{word}</span>
            ))}
          </div>
        </Field>
      </div>
      <div className="panel flex flex-col justify-center gap-3 p-5">
        <p className="mono text-[40px] leading-none">{acronym || "—"}</p>
        <p className="text-[13.5px] text-ink-soft">{acronym.length} letters from {phrase.split(/\s+/).filter(Boolean).length} words</p>
        <CopyButton value={acronym} label="Copy acronym" />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------- invoice builder */

type LineItem = { id: string; description: string; quantity: string; rate: string };

export function InvoiceGenerator() {
  const [from, setFrom] = useState("John Doe\njohn@example.com");
  const [to, setTo] = useState("Client name\nclient@example.com");
  const [number, setNumber] = useState("INV-0001");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [taxRate, setTaxRate] = useState("0");
  const [notes, setNotes] = useState("Payment due within 14 days. Thank you.");
  const [items, setItems] = useState<LineItem[]>([
    { id: "1", description: "Design work", quantity: "10", rate: "65" },
    { id: "2", description: "Development", quantity: "6", rate: "80" },
  ]);
  const [busy, setBusy] = useState(false);
  const [blob, setBlob] = useState<Blob | null>(null);

  const subtotal = items.reduce((sum, item) => sum + Number(item.quantity || 0) * Number(item.rate || 0), 0);
  const tax = (subtotal * Number(taxRate || 0)) / 100;
  const total = subtotal + tax;
  const money = (value: number) => new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(value);

  async function build() {
    setBusy(true);
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const bold = await doc.embedFont(StandardFonts.HelveticaBold);
    const page = doc.addPage([595.28, 841.89]);
    let y = 780;
    page.drawText("INVOICE", { x: 56, y, size: 22, font: bold });
    page.drawText(number, { x: 440, y, size: 11, font });
    y -= 28;
    page.drawText(date, { x: 440, y, size: 11, font });
    y -= 40;
    page.drawText("From", { x: 56, y, size: 9, font: bold, color: rgb(0.42, 0.46, 0.44) });
    page.drawText("To", { x: 310, y, size: 9, font: bold, color: rgb(0.42, 0.46, 0.44) });
    y -= 16;
    from.split("\n").forEach((line, index) => page.drawText(line, { x: 56, y: y - index * 14, size: 11, font }));
    to.split("\n").forEach((line, index) => page.drawText(line, { x: 310, y: y - index * 14, size: 11, font }));
    y -= 70;
    page.drawText("Description", { x: 56, y, size: 10, font: bold });
    page.drawText("Qty", { x: 360, y, size: 10, font: bold });
    page.drawText("Rate", { x: 410, y, size: 10, font: bold });
    page.drawText("Amount", { x: 480, y, size: 10, font: bold });
    y -= 8;
    page.drawLine({ start: { x: 56, y }, end: { x: 540, y }, thickness: 0.8, color: rgb(0.85, 0.88, 0.86) });
    y -= 18;
    items.forEach((item) => {
      const amount = Number(item.quantity || 0) * Number(item.rate || 0);
      page.drawText(item.description.slice(0, 48), { x: 56, y, size: 11, font });
      page.drawText(String(item.quantity), { x: 360, y, size: 11, font });
      page.drawText(money(Number(item.rate || 0)), { x: 410, y, size: 11, font });
      page.drawText(money(amount), { x: 480, y, size: 11, font });
      y -= 18;
    });
    y -= 10;
    const rows: [string, string][] = [
      ["Subtotal", money(subtotal)],
      [`Tax (${taxRate}%)`, money(tax)],
      ["Total", money(total)],
    ];
    rows.forEach(([label, value], index) => {
      page.drawText(label, { x: 410, y, size: index === 2 ? 12 : 11, font: index === 2 ? bold : font });
      page.drawText(value, { x: 480, y, size: index === 2 ? 12 : 11, font: index === 2 ? bold : font });
      y -= 18;
    });
    y -= 14;
    page.drawText(notes, { x: 56, y, size: 10, font, color: rgb(0.35, 0.4, 0.37) });
    setBlob(pdfBlob(await doc.save()));
    setBusy(false);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
      <div className="panel p-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="From">
            <textarea className="textarea h-16 font-sans text-[13px]" value={from} onChange={(event) => setFrom(event.target.value)} />
          </Field>
          <Field label="To">
            <textarea className="textarea h-16 font-sans text-[13px]" value={to} onChange={(event) => setTo(event.target.value)} />
          </Field>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-3">
          <Field label="Invoice number">
            <input className="input mono" value={number} onChange={(event) => setNumber(event.target.value)} />
          </Field>
          <Field label="Date">
            <input type="date" className="input" value={date} onChange={(event) => setDate(event.target.value)} />
          </Field>
          <Field label="Tax %">
            <input className="input mono" value={taxRate} onChange={(event) => setTaxRate(event.target.value)} />
          </Field>
        </div>
        <div className="mt-4 grid gap-2">
          {items.map((item, index) => (
            <div key={item.id} className="grid grid-cols-[1fr_60px_80px_auto] items-end gap-2">
              <Field label={index === 0 ? "Description" : ""}>
                <input
                  className="input"
                  value={item.description}
                  onChange={(event) => setItems(items.map((row, i) => (i === index ? { ...row, description: event.target.value } : row)))}
                />
              </Field>
              <Field label={index === 0 ? "Qty" : ""}>
                <input
                  className="input mono"
                  value={item.quantity}
                  onChange={(event) => setItems(items.map((row, i) => (i === index ? { ...row, quantity: event.target.value } : row)))}
                />
              </Field>
              <Field label={index === 0 ? "Rate" : ""}>
                <input
                  className="input mono"
                  value={item.rate}
                  onChange={(event) => setItems(items.map((row, i) => (i === index ? { ...row, rate: event.target.value } : row)))}
                />
              </Field>
              <button
                type="button"
                className="btn btn-ghost btn-sm !px-1.5"
                aria-label="Remove line"
                onClick={() => setItems(items.filter((row) => row.id !== item.id))}
              >
                <Icon name="trash" size={14} />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm mt-3"
          onClick={() => setItems([...items, { id: cropId(), description: "", quantity: "1", rate: "0" }])}
        >
          <Icon name="plus" size={14} />
          Add line
        </button>
        <Field label="Notes" className="mt-3">
          <textarea className="textarea h-14 font-sans text-[13px]" value={notes} onChange={(event) => setNotes(event.target.value)} />
        </Field>
        <button type="button" className="btn btn-primary mt-4" disabled={busy} onClick={() => void build()}>
          <Icon name="file" size={15} />
          {busy ? "Building…" : "Build invoice PDF"}
        </button>
        {blob && (
          <button type="button" className="btn btn-secondary ml-2 mt-4" onClick={() => downloadBlob(blob, `${number}.pdf`)}>
            <Icon name="download" size={15} />
            Download
          </button>
        )}
      </div>
      <div className="panel p-5">
        <h2 className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Summary</h2>
        <div className="mt-3 grid gap-3">
          <Stat label="Subtotal" value={money(subtotal)} />
          <Stat label="Tax" value={money(tax)} />
          <Stat label="Total" value={money(total)} />
        </div>
        <p className="mt-3 text-[12.5px] leading-relaxed text-ink-muted">
          The PDF is generated in your browser. Keep a copy of every invoice you issue for your own
          records.
        </p>
      </div>
    </div>
  );
}

function cropId() {
  return Math.random().toString(36).slice(2, 9);
}

/* ------------------------------------------------------------- timesheet */

export function TimesheetCalculator() {
  const [rows, setRows] = useState(
    ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map((day) => ({ day, start: "09:00", end: "17:00", breakMinutes: "30" })),
  );
  const [rate, setRate] = useState("20");

  const hours = rows.map((row) => {
    const [sh, sm] = row.start.split(":").map(Number);
    const [eh, em] = row.end.split(":").map(Number);
    const minutes = Math.max(0, eh * 60 + em - (sh * 60 + sm) - Number(row.breakMinutes || 0));
    return minutes / 60;
  });
  const total = hours.reduce((sum, value) => sum + value, 0);

  return (
    <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
      <div className="panel p-5">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-left text-[11.5px] uppercase tracking-[0.05em] text-ink-muted">
              <th className="pb-2 font-medium">Day</th>
              <th className="pb-2 font-medium">Start</th>
              <th className="pb-2 font-medium">End</th>
              <th className="pb-2 font-medium">Break</th>
              <th className="pb-2 font-medium">Hours</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row.day}>
                <td className="py-1.5 pr-2">{row.day}</td>
                <td className="py-1.5 pr-2">
                  <input type="time" className="input" value={row.start} onChange={(event) => setRows(rows.map((entry, i) => (i === index ? { ...entry, start: event.target.value } : entry)))} />
                </td>
                <td className="py-1.5 pr-2">
                  <input type="time" className="input" value={row.end} onChange={(event) => setRows(rows.map((entry, i) => (i === index ? { ...entry, end: event.target.value } : entry)))} />
                </td>
                <td className="py-1.5 pr-2">
                  <input className="input mono" value={row.breakMinutes} onChange={(event) => setRows(rows.map((entry, i) => (i === index ? { ...entry, breakMinutes: event.target.value } : entry)))} />
                </td>
                <td className="mono py-1.5">{hours[index].toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="panel p-5">
        <Field label="Hourly rate">
          <input className="input mono" value={rate} onChange={(event) => setRate(event.target.value)} />
        </Field>
        <div className="mt-4 grid gap-3">
          <Stat label="Total hours" value={total.toFixed(2)} />
          <Stat label="Overtime (over 40)" value={Math.max(0, total - 40).toFixed(2)} />
          <Stat label="Pay" value={new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(total * Number(rate || 0))} />
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------- eisenhower matrix */

export function EisenhowerMatrix() {
  const [tasks, setTasks] = useState<{ id: string; text: string; quadrant: 0 | 1 | 2 | 3 }[]>([
    { id: "1", text: "Fix the broken download", quadrant: 0 },
    { id: "2", text: "Plan next quarter", quadrant: 1 },
    { id: "3", text: "Reply to partner email", quadrant: 2 },
    { id: "4", text: "Reorganise old bookmarks", quadrant: 3 },
  ]);
  const [text, setText] = useState("");
  const [quadrant, setQuadrant] = useState<0 | 1 | 2 | 3>(0);

  const labels = ["Do first · urgent and important", "Schedule · important, not urgent", "Delegate · urgent, not important", "Delete · neither"];

  return (
    <div className="grid gap-5">
      <div className="panel p-5">
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (!text.trim()) return;
            setTasks([...tasks, { id: cropId(), text: text.trim(), quadrant }]);
            setText("");
          }}
        >
          <Field label="Task" className="min-w-56 flex-1">
            <input className="input" value={text} onChange={(event) => setText(event.target.value)} />
          </Field>
          <Field label="Quadrant">
            <select className="select" value={quadrant} onChange={(event) => setQuadrant(Number(event.target.value) as 0 | 1 | 2 | 3)}>
              {labels.map((label, index) => (
                <option key={label} value={index}>{label}</option>
              ))}
            </select>
          </Field>
          <button type="submit" className="btn btn-primary" disabled={!text.trim()}>
            <Icon name="plus" size={15} />
            Add
          </button>
        </form>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {labels.map((label, index) => (
          <div key={label} className="panel p-4">
            <h3 className="text-[12.5px] font-medium uppercase tracking-[0.05em] text-ink-muted">{label}</h3>
            <ul className="mt-2 grid gap-1.5">
              {tasks.filter((task) => task.quadrant === index).map((task) => (
                <li key={task.id} className="flex items-center gap-2 rounded-md border border-line px-2 py-1.5 text-[13px]">
                  <span className="flex-1">{task.text}</span>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm !px-1"
                    aria-label="Remove"
                    onClick={() => setTasks(tasks.filter((entry) => entry.id !== task.id))}
                  >
                    <Icon name="close" size={13} />
                  </button>
                </li>
              ))}
              {tasks.filter((task) => task.quadrant === index).length === 0 && (
                <li className="text-[12.5px] text-ink-muted">Nothing here.</li>
              )}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- collage */

export function ImageCollage() {
  const { image, error, loading, add } = useLoadedImage();
  const [extra, setExtra] = useState<string[]>([]);
  const [columns, setColumns] = useState(3);
  const [padding, setPadding] = useState(8);
  const [background, setBackground] = useState("#ffffff");
  const [cell, setCell] = useState(300);
  const [blob, setBlob] = useState<Blob | null>(null);

  async function handle(files: File[]) {
    await add(files.slice(0, 1));
    setExtra(files.slice(1).map((file) => URL.createObjectURL(file)));
  }

  async function build() {
    if (!image) return;
    const images: HTMLImageElement[] = [];
    const sources = [image.url, ...extra];
    for (const source of sources) {
      const element = new Image();
      element.src = source;
      await element.decode().catch(() => undefined);
      images.push(element);
    }
    const rows = Math.ceil(images.length / columns);
    const output = await renderCanvas(columns * cell, rows * cell, (context) => {
      context.fillStyle = background;
      context.fillRect(0, 0, columns * cell, rows * cell);
      images.forEach((element, index) => {
        const column = index % columns;
        const row = Math.floor(index / columns);
        const size = cell - padding * 2;
        const scale = Math.max(size / element.width, size / element.height);
        const width = element.width * scale;
        const height = element.height * scale;
        context.save();
        context.beginPath();
        context.rect(column * cell + padding, row * cell + padding, size, size);
        context.clip();
        context.drawImage(element, column * cell + padding + (size - width) / 2, row * cell + padding + (size - height) / 2, width, height);
        context.restore();
      });
    });
    setBlob(output);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <ImagePicker image={image} error={error} loading={loading} onFiles={handle} label="Add images (first one is the base)" />
        <p className="mt-2 text-[12.5px] text-ink-muted">{1 + extra.length} images ready</p>
      </div>
      <div className="panel p-5">
        <div className="grid grid-cols-2 gap-3">
          <Field label={`Columns — ${columns}`}>
            <input type="range" min={1} max={6} value={columns} onChange={(event) => setColumns(Number(event.target.value))} className="w-full accent-[#087f5b]" />
          </Field>
          <Field label={`Padding — ${padding}px`}>
            <input type="range" min={0} max={40} value={padding} onChange={(event) => setPadding(Number(event.target.value))} className="w-full accent-[#087f5b]" />
          </Field>
          <Field label={`Cell size — ${cell}px`}>
            <input type="range" min={120} max={600} step={20} value={cell} onChange={(event) => setCell(Number(event.target.value))} className="w-full accent-[#087f5b]" />
          </Field>
          <Field label="Background">
            <input type="color" className="input h-10 p-1" value={background} onChange={(event) => setBackground(event.target.value)} />
          </Field>
        </div>
        <button type="button" className="btn btn-primary mt-4" disabled={!image} onClick={() => void build()}>
          <Icon name="images" size={15} />
          Build collage
        </button>
        <ResultDownload blob={blob} filename="driflare-collage.png" />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- avatar */

export function AvatarGenerator() {
  const [initials, setInitials] = useState("JD");
  const [name, setName] = useState("John Doe");
  const [background, setBackground] = useState("#087f5b");
  const [foreground, setForeground] = useState("#ffffff");
  const [rounded, setRounded] = useState(true);
  const [blob, setBlob] = useState<Blob | null>(null);

  async function render() {
    const output = await renderCanvas(512, 512, (context) => {
      if (rounded) {
        context.beginPath();
        context.arc(256, 256, 240, 0, Math.PI * 2);
        context.fillStyle = background;
        context.fill();
        context.clip();
      } else {
        context.fillStyle = background;
        context.fillRect(0, 0, 512, 512);
      }
      context.fillStyle = foreground;
      context.font = "600 190px Inter, sans-serif";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText((initials || "JD").slice(0, 3).toUpperCase(), 256, 272);
    });
    setBlob(output);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Field label="Full name" hint="Initials are taken from the first letters.">
          <input
            className="input"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setInitials(
                event.target.value
                  .split(/\s+/)
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((part) => part[0])
                  .join("")
                  .toUpperCase(),
              );
            }}
          />
        </Field>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <Field label="Initials">
            <input className="input mono" value={initials} onChange={(event) => setInitials(event.target.value)} maxLength={3} />
          </Field>
          <Field label="Shape">
            <select className="select" value={rounded ? "circle" : "square"} onChange={(event) => setRounded(event.target.value === "circle")}>
              <option value="circle">Circle</option>
              <option value="square">Square</option>
            </select>
          </Field>
          <Field label="Background">
            <input type="color" className="input h-10 p-1" value={background} onChange={(event) => setBackground(event.target.value)} />
          </Field>
          <Field label="Text">
            <input type="color" className="input h-10 p-1" value={foreground} onChange={(event) => setForeground(event.target.value)} />
          </Field>
        </div>
        <button type="button" className="btn btn-primary mt-4" onClick={() => void render()}>
          <Icon name="star" size={15} />
          Create avatar
        </button>
        <ResultDownload blob={blob} filename="driflare-avatar.png" note="512 × 512 PNG" />
      </div>
      <div className="panel flex items-center justify-center p-5">
        <div
          className={`flex h-40 w-40 items-center justify-center text-[46px] font-semibold ${rounded ? "rounded-full" : "rounded-lg"}`}
          style={{ background, color: foreground }}
        >
          {(initials || "JD").slice(0, 3).toUpperCase()}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------- spelling practice */

export function SpellingPractice() {
  const [list, setList] = useState("necessary\nseparate\ndefinitely\nrhythm\naccommodate");
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [feedback, setFeedback] = useState<string | null>(null);

  const words = list.split("\n").map((word) => word.trim()).filter(Boolean);
  const current = words[index % Math.max(1, words.length)];

  function check() {
    const correct = answer.trim().toLowerCase() === current.toLowerCase();
    setScore({ correct: score.correct + (correct ? 1 : 0), total: score.total + 1 });
    setFeedback(correct ? "Correct." : `Not quite — ${current}.`);
    setAnswer("");
    setIndex((value) => value + 1);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Field label="Your word list" hint="One word per line.">
          <textarea className="textarea h-32" value={list} onChange={(event) => setList(event.target.value)} />
        </Field>
        <p className="mono mt-2 text-[12px] text-ink-muted">{words.length} words</p>
      </div>
      <div className="panel p-5">
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => { window.speechSynthesis?.speak(new SpeechSynthesisUtterance(current)); }}>
          <Icon name="play" size={14} />
          Hear the word
        </button>
        <Field label="Type the word you hear" className="mt-4">
          <input
            className="input mono"
            value={answer}
            onChange={(event) => setAnswer(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") check();
            }}
          />
        </Field>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button type="button" className="btn btn-primary" onClick={check} disabled={!answer.trim()}>
            Check
          </button>
          <span className="mono text-[12.5px] text-ink-muted">
            {score.correct} / {score.total}
          </span>
        </div>
        {feedback && <p className="mt-3 text-[13.5px] text-ink-soft">{feedback}</p>}
      </div>
    </div>
  );
}

/* --------------------------------------------------------- pdf page numbers */

export function PdfPageNumbers() {
  const [file, setFile] = useState<File | null>(null);
  const [position, setPosition] = useState<"bottom-centre" | "bottom-right" | "top-right">("bottom-centre");
  const [startAt, setStartAt] = useState("1");
  const [format, setFormat] = useState("n");
  const [blob, setBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function build() {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const doc = await PDFDocument.load(new Uint8Array(await file.arrayBuffer()), { ignoreEncryption: true });
      const font = await doc.embedFont(StandardFonts.Helvetica);
      doc.getPages().forEach((page, index) => {
        const label =
          format === "n" ? String(index + Number(startAt || 1))
            : format === "n-of-total" ? `${index + Number(startAt || 1)} of ${doc.getPageCount()}`
              : `Page ${index + Number(startAt || 1)}`;
        const width = page.getWidth();
        const x = position === "bottom-centre" ? width / 2 - font.widthOfTextAtSize(label, 9) / 2 : width - 56;
        const y = position === "top-right" ? page.getHeight() - 32 : 24;
        page.drawText(label, { x, y, size: 9, font, color: rgb(0.4, 0.45, 0.42) });
      });
      setBlob(pdfBlob(await doc.save()));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not read this PDF");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Field label="PDF file">
          <input
            type="file"
            accept="application/pdf,.pdf"
            className="input"
            onChange={(event) => {
              setFile(event.target.files?.[0] ?? null);
              setBlob(null);
            }}
          />
        </Field>
        {error && <div className="mt-3"><Notice tone="error">{error}</Notice></div>}
        <p className="mt-3 text-[12.5px] text-ink-muted">The file is edited in your browser and never uploaded.</p>
      </div>
      <div className="panel p-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Position">
            <select className="select" value={position} onChange={(event) => setPosition(event.target.value as typeof position)}>
              <option value="bottom-centre">Bottom centre</option>
              <option value="bottom-right">Bottom right</option>
              <option value="top-right">Top right</option>
            </select>
          </Field>
          <Field label="Start numbering at">
            <input className="input mono" value={startAt} onChange={(event) => setStartAt(event.target.value)} />
          </Field>
          <Field label="Format">
            <select className="select" value={format} onChange={(event) => setFormat(event.target.value)}>
              <option value="n">1</option>
              <option value="n-of-total">1 of 10</option>
              <option value="page-n">Page 1</option>
            </select>
          </Field>
        </div>
        <button type="button" className="btn btn-primary mt-4" disabled={!file || busy} onClick={() => void build()}>
          <Icon name="file" size={15} />
          {busy ? "Numbering…" : "Add page numbers"}
        </button>
        {blob && (
          <button type="button" className="btn btn-secondary ml-2 mt-4" onClick={() => downloadBlob(blob, "numbered.pdf")}>
            <Icon name="download" size={15} />
            Download
          </button>
        )}
      </div>
    </div>
  );
}
