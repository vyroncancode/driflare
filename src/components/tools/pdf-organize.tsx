"use client";

import { useState } from "react";
import { degrees, PDFDocument } from "pdf-lib";
import { Notice } from "@/components/ui";
import { Icon } from "@/components/icons";
import { pdfBlob } from "@/lib/pdf";
import { PdfDropzone, ResultCard, usePdfFiles } from "./pdf-kit";

type Rotation = 0 | 90 | 180 | 270;

export function OrganizePdf() {
  const { files, error, loading, add, reset } = usePdfFiles(false);
  const [rotations, setRotations] = useState<Record<number, Rotation>>({});
  const [removed, setRemoved] = useState<Set<number>>(new Set());
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ blob: Blob; name: string } | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const entry = files[0];
  const pageCount = entry?.doc.getPageCount() ?? 0;
  const order = entry ? entry.doc.getPageIndices().filter((index) => !removed.has(index)) : [];

  function rotate(index: number, direction: -1 | 1) {
    setRotations((current) => {
      const next = ((current[index] ?? 0) + direction * 90 + 360) % 360;
      return { ...current, [index]: next as Rotation };
    });
  }

  function toggleRemoved(index: number) {
    setRemoved((current) => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }

  function move(index: number, direction: -1 | 1) {
    setMessage(null);
    if (!entry) return;
    const visible = entry.doc.getPageIndices().filter((i) => !removed.has(i));
    const position = visible.indexOf(index);
    const target = position + direction;
    if (target < 0 || target >= visible.length) return;
    [visible[position], visible[target]] = [visible[target], visible[position]];
    setRemoved(new Set(entry.doc.getPageIndices().filter((i) => !visible.includes(i))));
    // Store the new order by re-using the rotations map and a hidden order list.
    setHiddenOrder(visible);
  }

  const [hiddenOrder, setHiddenOrder] = useState<number[] | null>(null);
  const finalOrder = hiddenOrder && hiddenOrder.length === order.length ? hiddenOrder : order;

  async function save() {
    if (!entry) return;
    setBusy(true);
    setMessage(null);
    try {
      const target = await PDFDocument.create();
      const copied = await target.copyPages(entry.doc, finalOrder);
      copied.forEach((page, position) => {
        const originalIndex = finalOrder[position];
        const rotation = rotations[originalIndex] ?? 0;
        const existing = page.getRotation().angle;
        page.setRotation(degrees((existing + rotation) % 360));
        target.addPage(page);
      });
      const bytes = await target.save();
      setResult({
        blob: pdfBlob(bytes),
        name: `${entry.file.name.replace(/\.pdf$/i, "")}-organised.pdf`,
      });
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Could not save this PDF");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
      <div className="panel p-5">
        <PdfDropzone multiple={false} onFiles={add} loading={loading} error={error} />
        {entry && (
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setRotations(
                  Object.fromEntries(order.map((index) => [index, 90])) as Record<number, Rotation>,
                );
              }}
            >
              Rotate all 90°
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setRotations({});
                setRemoved(new Set());
                setHiddenOrder(null);
              }}
            >
              Reset changes
            </button>
          </div>
        )}
        {entry && (
          <ul className="mt-4 grid gap-2">
            {finalOrder.map((index, position) => {
              const page = entry.doc.getPage(index);
              return (
                <li
                  key={index}
                  className="flex flex-wrap items-center gap-3 rounded-lg border border-line bg-surface-2 px-3 py-2.5"
                >
                  <span className="mono text-[12.5px] text-ink-muted">#{position + 1}</span>
                  <span className="mono flex-1 text-[12.5px]">
                    {page.getWidth().toFixed(0)} × {page.getHeight().toFixed(0)} pt
                    {rotations[index] ? ` · rotated ${rotations[index]}°` : ""}
                  </span>
                  <span className="flex items-center gap-1">
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm !px-1.5"
                      aria-label="Rotate left"
                      onClick={() => rotate(index, -1)}
                    >
                      ↺
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm !px-1.5"
                      aria-label="Rotate right"
                      onClick={() => rotate(index, 1)}
                    >
                      ↻
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm !px-1.5"
                      disabled={position === 0}
                      aria-label="Move up"
                      onClick={() => move(index, -1)}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm !px-1.5"
                      disabled={position === finalOrder.length - 1}
                      aria-label="Move down"
                      onClick={() => move(index, 1)}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm !px-1.5 text-red-600"
                      aria-label="Delete page"
                      onClick={() => toggleRemoved(index)}
                    >
                      <Icon name="trash" size={14} />
                    </button>
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="panel p-5">
        <h2 className="text-[13px] font-medium uppercase tracking-[0.06em] text-ink-muted">
          Changes
        </h2>
        <ul className="mt-3 grid gap-1.5 text-[13.5px] text-ink-soft">
          <li>{pageCount} pages in the original document</li>
          <li>{finalOrder.length} pages in the new document</li>
          <li>
            {Object.values(rotations).filter(Boolean).length} page rotations applied
          </li>
        </ul>
        <button
          type="button"
          className="btn btn-primary mt-4"
          disabled={!entry || busy || finalOrder.length === 0}
          onClick={() => void save()}
        >
          <Icon name="download" size={15} />
          Save new PDF
        </button>
        {busy && <p className="mt-3 text-[13px] text-ink-muted">Saving…</p>}
        {message && (
          <div className="mt-4">
            <Notice tone="warn">{message}</Notice>
          </div>
        )}
        {result && !busy && (
          <div className="mt-4">
            <ResultCard filename={result.name} blob={result.blob} />
          </div>
        )}
        <p className="mt-4 text-[12.5px] leading-relaxed text-ink-muted">
          Tip: to restore a deleted page, use “Reset changes”. Pages are listed by their original
          position so nothing is lost until you save.
        </p>
      </div>
    </div>
  );
}
