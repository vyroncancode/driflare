"use client";

import { useState } from "react";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { Field, Notice, Segmented } from "@/components/ui";
import { Icon } from "@/components/icons";
import { pdfBlob } from "@/lib/pdf";
import { downloadBlob, formatBytes } from "@/lib/pdf";

type PageKey = "A4" | "Letter" | "A5";

const sizes: Record<PageKey, [number, number]> = {
  A4: [595.28, 841.89],
  Letter: [612, 792],
  A5: [419.53, 595.28],
};

export function TextToPdf() {
  const [text, setText] = useState(
    "Meeting notes — 14 March\n\n1. Welcome and apologies\n2. Review of last month's numbers\n3. Plan for the next release\n\nEach line wraps automatically and the document paginates for you.",
  );
  const [pageSize, setPageSize] = useState<PageKey>("A4");
  const [fontSize, setFontSize] = useState(11);
  const [margin, setMargin] = useState(56);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ blob: Blob; name: string; pages: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function build() {
    setBusy(true);
    setError(null);
    try {
      const doc = await PDFDocument.create();
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const bold = await doc.embedFont(StandardFonts.HelveticaBold);
      doc.setProducer("Driflare");
      const [width, height] = sizes[pageSize];
      const lineHeight = fontSize * 1.55;
      let page = doc.addPage([width, height]);
      let cursorY = height - margin;
      const maxWidth = width - margin * 2;
      let pageNumber = 1;

      const newPage = () => {
        page = doc.addPage([width, height]);
        pageNumber += 1;
        cursorY = height - margin;
      };

      for (const rawLine of text.split("\n")) {
        const isHeading = /^[0-9]+[.)]\s|^[A-Z][^.]{0,70}:$/.test(rawLine.trim());
        const activeFont = isHeading ? bold : font;
        const words = rawLine.split(/(\s+)/);
        let line = "";
        const flush = () => {
          if (cursorY - lineHeight < margin) newPage();
          page.drawText(line, {
            x: margin,
            y: cursorY - fontSize,
            size: fontSize,
            font: activeFont,
            color: rgb(0.05, 0.07, 0.06),
          });
          cursorY -= lineHeight;
          line = "";
        };
        for (const word of words) {
          const candidate = line + word;
          if (activeFont.widthOfTextAtSize(candidate.trimEnd(), fontSize) > maxWidth && line.trim()) {
            flush();
            line = word.trimStart();
          } else {
            line = candidate;
          }
        }
        if (line.trim()) flush();
        else cursorY -= lineHeight * 0.6;
      }

      const pages = doc.getPages();
      pages.forEach((current, index) => {
        current.drawText(String(index + 1), {
          x: width / 2 - 6,
          y: 24,
          size: 9,
          font,
          color: rgb(0.45, 0.5, 0.47),
        });
      });
      void pageNumber;

      const bytes = await doc.save();
      setResult({
        blob: pdfBlob(bytes),
        name: "driflare-document.pdf",
        pages: pages.length,
      });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not create the PDF");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
      <div className="panel p-5">
        <Field label="Text" hint="Lines that start with a number or end with a colon are set in bold.">
          <textarea
            className="textarea h-80 font-sans text-[14px]"
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
        </Field>
        <p className="mono mt-3 text-[12.5px] text-ink-muted">
          {text.length.toLocaleString()} characters · {text.split(/\n/).length} lines
        </p>
      </div>

      <div className="panel p-5">
        <div className="grid gap-4">
          <Field label="Page size">
            <Segmented
              ariaLabel="Page size"
              value={pageSize}
              onChange={setPageSize}
              options={[
                { value: "A4", label: "A4" },
                { value: "Letter", label: "Letter" },
                { value: "A5", label: "A5" },
              ]}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={`Type size — ${fontSize} pt`}>
              <input
                type="range"
                min={8}
                max={18}
                value={fontSize}
                onChange={(event) => setFontSize(Number(event.target.value))}
                className="w-full accent-[#087f5b]"
              />
            </Field>
            <Field label={`Margin — ${margin} pt`}>
              <input
                type="range"
                min={24}
                max={90}
                value={margin}
                onChange={(event) => setMargin(Number(event.target.value))}
                className="w-full accent-[#087f5b]"
              />
            </Field>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-primary mt-5"
          disabled={text.trim().length === 0 || busy}
          onClick={() => void build()}
        >
          <Icon name="file" size={15} />
          Create PDF
        </button>
        {busy && <p className="mt-3 text-[13px] text-ink-muted">Setting pages…</p>}
        {error && (
          <div className="mt-4">
            <Notice tone="error">{error}</Notice>
          </div>
        )}
        {result && !busy && (
          <div className="mt-4">
            <p className="text-[14px] font-medium">{result.name}</p>
            <p className="mono mt-0.5 text-[12.5px] text-ink-muted">
              {result.pages} page{result.pages === 1 ? "" : "s"} · {formatBytes(result.blob.size)}
            </p>
            <button
              type="button"
              className="btn btn-primary mt-3"
              onClick={() => downloadBlob(result.blob, result.name)}
            >
              <Icon name="download" size={15} />
              Download
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
