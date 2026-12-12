"use client";

import { useState } from "react";
import { Notice, Stat } from "@/components/ui";
import { Icon } from "@/components/icons";
import { PdfDropzone, usePdfFiles } from "./pdf-kit";

function mm(points: number) {
  return Math.round((points / 72) * 25.4);
}

export function PdfMetadata() {
  const { files, error, loading, add, reset } = usePdfFiles(false);
  const entry = files[0];

  const created = entry?.doc.getCreationDate();
  const modified = entry?.doc.getModificationDate();

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1.25fr]">
      <div className="panel p-5">
        <PdfDropzone multiple={false} onFiles={add} loading={loading} error={error} />
        {entry && (
          <button
            type="button"
            className="btn btn-secondary btn-sm mt-4"
            onClick={() => {
              reset();
            }}
          >
            Choose another file
          </button>
        )}
        <p className="mt-4 text-[12.5px] leading-relaxed text-ink-muted">
          The file is read in your browser. Driflare does not receive a copy.
        </p>
      </div>

      <div className="panel p-5">
        {entry ? (
          <>
            <h2 className="text-[14.5px] font-medium">{entry.file.name}</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Stat label="Pages" value={entry.doc.getPageCount()} />
              <Stat label="File size" value={`${(entry.file.size / 1024).toFixed(0)} KB`} />
            </div>
            <dl className="mt-5 divide-y divide-line border-y border-line text-[13.5px]">
              {[
                ["Title", entry.doc.getTitle()],
                ["Author", entry.doc.getAuthor()],
                ["Subject", entry.doc.getSubject()],
                ["Creator", entry.doc.getCreator()],
                ["Producer", entry.doc.getProducer()],
                ["Created", created ? created.toLocaleString() : null],
                ["Modified", modified ? modified.toLocaleString() : null],
              ].map(([label, value]) => (
                <div key={label as string} className="flex gap-4 py-2">
                  <dt className="w-28 shrink-0 text-ink-muted">{label}</dt>
                  <dd className="min-w-0 break-words">{value || "Not set"}</dd>
                </div>
              ))}
            </dl>
            <h3 className="mt-6 text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Pages</h3>
            <div className="mt-2 max-h-72 overflow-y-auto rounded-[var(--radius-panel)] border border-line">
              <table className="w-full text-[13px]">
                <thead className="bg-surface-2 text-left text-[11.5px] uppercase tracking-[0.06em] text-ink-muted">
                  <tr>
                    <th className="px-3 py-2 font-medium">#</th>
                    <th className="px-3 py-2 font-medium">Size (pt)</th>
                    <th className="px-3 py-2 font-medium">Size (mm)</th>
                    <th className="px-3 py-2 font-medium">Rotation</th>
                  </tr>
                </thead>
                <tbody className="mono">
                  {entry.doc.getPages().map((page, index) => (
                    <tr key={index} className="border-t border-line">
                      <td className="px-3 py-1.5">{index + 1}</td>
                      <td className="px-3 py-1.5">
                        {page.getWidth().toFixed(0)} × {page.getHeight().toFixed(0)}
                      </td>
                      <td className="px-3 py-1.5">
                        {mm(page.getWidth())} × {mm(page.getHeight())}
                      </td>
                      <td className="px-3 py-1.5">{page.getRotation().angle}°</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="flex h-full min-h-48 items-center">
            <Notice>
              Add a PDF to see its document properties and page geometry.
            </Notice>
          </div>
        )}
        {entry && (
          <p className="mono mt-4 flex items-center gap-1.5 text-[12px] text-ink-muted">
            <Icon name="shield" size={13} className="text-brand" />
            Read locally, nothing uploaded
          </p>
        )}
      </div>
    </div>
  );
}
