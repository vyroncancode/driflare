"use client";

import { useState } from "react";
import { Notice } from "@/components/ui";
import { Icon } from "@/components/icons";
import { pdfBlob } from "@/lib/pdf";
import { FileRow, PdfDropzone, ResultCard, usePdfFiles } from "./pdf-kit";

export function CompressPdf() {
  const { files, error, loading, add, reset } = usePdfFiles(false);
  const [stripMetadata, setStripMetadata] = useState(true);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ blob: Blob; name: string; original: number } | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const entry = files[0];

  async function run() {
    if (!entry) return;
    setBusy(true);
    setMessage(null);
    try {
      const doc = entry.doc;
      if (stripMetadata) {
        doc.setTitle("");
        doc.setAuthor("");
        doc.setSubject("");
        doc.setKeywords([]);
        doc.setProducer("Driflare");
        doc.setCreator("Driflare");
      }
      doc.setModificationDate(new Date());
      const bytes = await doc.save({ useObjectStreams: true, addDefaultPage: false });
      setResult({
        blob: pdfBlob(bytes),
        name: `${entry.file.name.replace(/\.pdf$/i, "")}-compressed.pdf`,
        original: entry.file.size,
      });
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Could not rebuild this PDF");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
      <div className="panel p-5">
        <PdfDropzone multiple={false} onFiles={add} loading={loading} error={error} />
        {entry && (
          <ul className="mt-4">
            <FileRow
              file={entry.file}
              pages={entry.doc.getPageCount()}
              onRemove={() => {
                reset();
                setResult(null);
              }}
            />
          </ul>
        )}
        <label className="mt-4 flex items-center gap-2.5 text-[13.5px]">
          <input
            type="checkbox"
            className="h-4 w-4 accent-[#087f5b]"
            checked={stripMetadata}
            onChange={(event) => setStripMetadata(event.target.checked)}
          />
          Remove title, author and subject metadata
        </label>
      </div>

      <div className="panel p-5">
        <h2 className="text-[13px] font-medium uppercase tracking-[0.06em] text-ink-muted">
          How compression works here
        </h2>
        <p className="mt-2 text-[13.5px] leading-relaxed text-ink-soft">
          Driflare rebuilds the document with object streams and a compressed cross-reference table,
          which removes unused objects and duplicate structures. Images are not re-encoded, so a PDF
          made of photos will not shrink much — the size difference below is the real result.
        </p>
        <button
          type="button"
          className="btn btn-primary mt-4"
          disabled={!entry || busy}
          onClick={() => void run()}
        >
          <Icon name="file" size={15} />
          Compress
        </button>
        {busy && <p className="mt-3 text-[13px] text-ink-muted">Rebuilding…</p>}
        {message && (
          <div className="mt-4">
            <Notice tone="warn">{message}</Notice>
          </div>
        )}
        {result && !busy && (
          <div className="mt-4">
            <ResultCard filename={result.name} blob={result.blob} originalSize={result.original} />
          </div>
        )}
      </div>
    </div>
  );
}
