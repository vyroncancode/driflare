"use client";

import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { Field, Notice } from "@/components/ui";
import { Icon } from "@/components/icons";
import { pdfBlob } from "@/lib/pdf";
import { FileRow, PdfDropzone, ResultCard, usePdfFiles } from "./pdf-kit";

export function MergePdf() {
  const { files, setFiles, error, setError, loading, add } = usePdfFiles(true);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ blob: Blob; name: string } | null>(null);

  function move(index: number, direction: -1 | 1) {
    const next = [...files];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setFiles(next);
  }

  async function merge() {
    setBusy(true);
    setError(null);
    try {
      const merged = await PDFDocument.create();
      for (const entry of files) {
        const pages = await merged.copyPages(entry.doc, entry.doc.getPageIndices());
        pages.forEach((page) => merged.addPage(page));
      }
      merged.setProducer("Driflare");
      merged.setModificationDate(new Date());
      const bytes = await merged.save();
      setResult({ blob: pdfBlob(bytes), name: "driflare-merged.pdf" });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not merge these files");
    } finally {
      setBusy(false);
    }
  }

  const totalPages = files.reduce((sum, entry) => sum + entry.doc.getPageCount(), 0);

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
      <div className="panel p-5">
        <PdfDropzone multiple onFiles={add} loading={loading} error={error} label="Drop PDF files here" />
        {files.length > 0 && (
          <ul className="mt-4">
            {files.map((entry, index) => (
              <FileRow
                key={`${entry.file.name}-${index}`}
                file={entry.file}
                pages={entry.doc.getPageCount()}
                index={index}
                total={files.length}
                onMove={(direction) => move(index, direction)}
                onRemove={() => setFiles(files.filter((_, i) => i !== index))}
              />
            ))}
          </ul>
        )}
        {files.length > 1 && (
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() =>
                setFiles([...files].sort((a, b) => a.file.name.localeCompare(b.file.name)))
              }
            >
              Sort by name
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setFiles([...files].reverse())}
            >
              Reverse order
            </button>
          </div>
        )}
      </div>

      <div className="panel p-5">
        <h2 className="text-[13px] font-medium uppercase tracking-[0.06em] text-ink-muted">
          Merge
        </h2>
        <p className="mt-2 text-[13.5px] leading-relaxed text-ink-soft">
          Files are joined in the order shown above. Page sizes and orientations are kept as they
          are in each source document.
        </p>
        <button
          type="button"
          className="btn btn-primary mt-4"
          disabled={files.length < 2 || busy}
          onClick={() => void merge()}
        >
          <Icon name="file" size={15} />
          Merge {files.length > 1 ? `${files.length} files` : "files"}
        </button>
        {files.length >= 2 && (
          <p className="mono mt-3 text-[12.5px] text-ink-muted">{totalPages} pages in total</p>
        )}
        {busy && <p className="mt-3 text-[13px] text-ink-muted">Merging…</p>}
        {result && !busy && (
          <div className="mt-4">
            <ResultCard filename={result.name} blob={result.blob} />
          </div>
        )}
        {files.length === 0 && (
          <div className="mt-4">
            <Notice tone="info">Add at least two PDF files to enable merging.</Notice>
          </div>
        )}
      </div>
    </div>
  );
}
