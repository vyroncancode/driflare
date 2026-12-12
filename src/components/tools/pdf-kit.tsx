"use client";

import { useCallback, useState } from "react";
import { PDFDocument } from "pdf-lib";
import { FileDrop, Notice, Spinner } from "@/components/ui";
import { Icon } from "@/components/icons";
import { downloadBlob, formatBytes, loadPdf } from "@/lib/pdf";

export type LoadedFile = { file: File; doc: PDFDocument };

export function usePdfFiles(multiple: boolean) {
  const [files, setFiles] = useState<LoadedFile[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const add = useCallback(
    async (incoming: File[]) => {
      setError(null);
      const accepted = multiple ? incoming : incoming.slice(0, 1);
      const pdfs = accepted.filter((file) => file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf"));
      if (pdfs.length === 0) {
        setError("That file is not a PDF. Choose a .pdf file.");
        return;
      }
      setLoading(true);
      try {
        const loaded: LoadedFile[] = [];
        for (const file of pdfs) {
          try {
            loaded.push({ file, doc: await loadPdf(file) });
          } catch {
            setError(`${file.name} could not be read. It may be encrypted or damaged.`);
          }
        }
        setFiles((current) => (multiple ? [...current, ...loaded] : loaded));
      } finally {
        setLoading(false);
      }
    },
    [multiple],
  );

  const reset = useCallback(() => {
    setFiles([]);
    setError(null);
  }, []);

  return { files, setFiles, error, setError, loading, add, reset };
}

export function PdfDropzone({
  multiple,
  onFiles,
  loading,
  error,
  label,
  hint,
  compact,
}: {
  multiple: boolean;
  onFiles: (files: File[]) => void;
  loading?: boolean;
  error?: string | null;
  label?: string;
  hint?: string;
  compact?: boolean;
}) {
  return (
    <div className="grid gap-3">
      <FileDrop
        accept="application/pdf,.pdf"
        multiple={multiple}
        onFiles={onFiles}
        label={label ?? "Drop a PDF here"}
        hint={hint ?? "Nothing is uploaded. The file is opened by your browser."}
        compact={compact}
      />
      {loading && <Spinner label="Reading PDF" />}
      {error && (
        <Notice tone="error">
          {error}
        </Notice>
      )}
    </div>
  );
}

export function FileRow({
  file,
  pages,
  onRemove,
  index,
  onMove,
  total,
}: {
  file: File;
  pages?: number;
  onRemove: () => void;
  index?: number;
  onMove?: (direction: -1 | 1) => void;
  total?: number;
}) {
  return (
    <li className="flex items-center gap-3 border-b border-line py-2.5 last:border-0">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-line bg-surface-2 text-ink-muted">
        <Icon name="file" size={15} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13.5px] font-medium">{file.name}</span>
        <span className="mono text-[12px] text-ink-muted">
          {formatBytes(file.size)}
          {pages !== undefined ? ` · ${pages} page${pages === 1 ? "" : "s"}` : ""}
        </span>
      </span>
      {onMove && index !== undefined && total !== undefined && (
        <span className="flex items-center gap-1">
          <button
            type="button"
            className="btn btn-ghost btn-sm !px-1.5"
            disabled={index === 0}
            aria-label="Move up"
            onClick={() => onMove(-1)}
          >
            ↑
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm !px-1.5"
            disabled={index === total - 1}
            aria-label="Move down"
            onClick={() => onMove(1)}
          >
            ↓
          </button>
        </span>
      )}
      <button type="button" className="btn btn-ghost btn-sm !px-1.5" aria-label="Remove" onClick={onRemove}>
        <Icon name="close" size={14} />
      </button>
    </li>
  );
}

export function ResultCard({
  filename,
  blob,
  originalSize,
  newSize,
  note,
}: {
  filename: string;
  blob: Blob;
  originalSize?: number;
  newSize?: number;
  note?: string;
}) {
  const saved =
    originalSize && newSize
      ? Math.round(((originalSize - newSize) / originalSize) * 100)
      : null;
  return (
    <div className="panel p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[14.5px] font-medium">{filename}</p>
          <p className="mono mt-0.5 text-[12.5px] text-ink-muted">
            {formatBytes(blob.size)}
            {saved !== null && saved !== 0
              ? ` · ${saved > 0 ? `${saved}% smaller` : `${Math.abs(saved)}% larger`}`
              : ""}
            {note ? ` · ${note}` : ""}
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => downloadBlob(blob, filename)}>
          <Icon name="download" size={15} />
          Download
        </button>
      </div>
      {saved !== null && saved <= 0 && (
        <p className="mt-3 text-[12.5px] text-ink-muted">
          This file could not be made smaller with lossless rebuilding. Images inside the PDF are
          already compressed, so the honest result is the size above.
        </p>
      )}
    </div>
  );
}
