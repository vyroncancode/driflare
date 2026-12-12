"use client";

import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { Field, Notice, Segmented } from "@/components/ui";
import { Icon } from "@/components/icons";
import { pdfBlob } from "@/lib/pdf";
import { FileRow, PdfDropzone, ResultCard, usePdfFiles } from "./pdf-kit";
import { downloadBlob } from "@/lib/pdf";

function parseRanges(input: string, max: number): number[] {
  const pages = new Set<number>();
  for (const chunk of input.split(",")) {
    const part = chunk.trim();
    if (!part) continue;
    const range = /^(\d+)\s*-\s*(\d+)$/.exec(part);
    if (range) {
      const from = Number(range[1]);
      const to = Number(range[2]);
      for (let page = Math.min(from, to); page <= Math.max(from, to); page += 1) {
        if (page >= 1 && page <= max) pages.add(page - 1);
      }
      continue;
    }
    const single = Number(part);
    if (Number.isInteger(single) && single >= 1 && single <= max) pages.add(single - 1);
  }
  return [...pages].sort((a, b) => a - b);
}

export function SplitPdf() {
  const { files, error, loading, add, reset } = usePdfFiles(false);
  const [mode, setMode] = useState<"range" | "each">("range");
  const [range, setRange] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ blob: Blob; name: string; note?: string } | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const entry = files[0];
  const pageCount = entry?.doc.getPageCount() ?? 0;

  async function run() {
    if (!entry) return;
    setBusy(true);
    setMessage(null);
    try {
      const indices =
        mode === "range" ? parseRanges(range, pageCount) : entry.doc.getPageIndices();
      if (indices.length === 0) {
        setMessage("Choose at least one page between 1 and " + pageCount + ".");
        return;
      }
      if (mode === "each") {
        const JSZip = (await import("jszip")).default;
        const zip = new JSZip();
        for (const index of indices) {
          const single = await PDFDocument.create();
          const [copied] = await single.copyPages(entry.doc, [index]);
          single.addPage(copied);
          const bytes = await single.save();
          zip.file(`${entry.file.name.replace(/\.pdf$/i, "")}-page-${index + 1}.pdf`, bytes);
        }
        const blob = await zip.generateAsync({ type: "blob" });
        setResult({
          blob,
          name: `${entry.file.name.replace(/\.pdf$/i, "")}-pages.zip`,
          note: `${indices.length} files in a ZIP`,
        });
        return;
      }
      const target = await PDFDocument.create();
      const copied = await target.copyPages(entry.doc, indices);
      copied.forEach((page) => target.addPage(page));
      const bytes = await target.save();
      setResult({
        blob: pdfBlob(bytes),
        name: `${entry.file.name.replace(/\.pdf$/i, "")}-extract.pdf`,
        note: `${indices.length} pages`,
      });
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Could not split this PDF");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
      <div className="panel p-5">
        <PdfDropzone
          multiple={false}
          onFiles={add}
          loading={loading}
          error={error}
          label="Drop a PDF here"
        />
        {entry && (
          <ul className="mt-4">
            <FileRow
              file={entry.file}
              pages={pageCount}
              onRemove={() => {
                reset();
                setResult(null);
              }}
            />
          </ul>
        )}
        {entry && (
          <div className="mt-4 grid gap-4">
            <Segmented
              ariaLabel="Split mode"
              value={mode}
              onChange={setMode}
              options={[
                { value: "range", label: "Extract a range" },
                { value: "each", label: "One file per page" },
              ]}
            />
            {mode === "range" && (
              <Field
                label="Pages to keep"
                hint={`Use single pages and ranges, for example 1-3, 7, 12-${pageCount}.`}
              >
                <input
                  className="input mono"
                  value={range}
                  onChange={(event) => setRange(event.target.value)}
                  placeholder={`1-3, 5-${pageCount}`}
                />
              </Field>
            )}
          </div>
        )}
      </div>

      <div className="panel p-5">
        <h2 className="text-[13px] font-medium uppercase tracking-[0.06em] text-ink-muted">Split</h2>
        <p className="mt-2 text-[13.5px] leading-relaxed text-ink-soft">
          Extracting a range produces one new PDF. Splitting every page produces a ZIP archive with
          one PDF per page.
        </p>
        <button
          type="button"
          className="btn btn-primary mt-4"
          disabled={!entry || busy}
          onClick={() => void run()}
        >
          <Icon name="download" size={15} />
          {mode === "range" ? "Extract pages" : "Split every page"}
        </button>
        {mode === "each" && entry && (
          <p className="mono mt-3 text-[12.5px] text-ink-muted">
            {pageCount} files will be created
          </p>
        )}
        {busy && <p className="mt-3 text-[13px] text-ink-muted">Working…</p>}
        {message && (
          <div className="mt-4">
            <Notice tone="warn">{message}</Notice>
          </div>
        )}
        {result && !busy && (
          <div className="mt-4 grid gap-3">
            <ResultCard filename={result.name} blob={result.blob} note={result.note} />
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => downloadBlob(result.blob, result.name)}
            >
              <Icon name="download" size={14} />
              Download again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
