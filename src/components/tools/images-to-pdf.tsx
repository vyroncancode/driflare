"use client";

import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { Field, Notice, Segmented } from "@/components/ui";
import { Icon } from "@/components/icons";
import { pdfBlob, rasteriseImage } from "@/lib/pdf";
import { downloadBlob, formatBytes } from "@/lib/pdf";

type ImageEntry = { file: File; url: string; width: number; height: number };

const pageSizes: Record<string, [number, number]> = {
  A4: [595.28, 841.89],
  Letter: [612, 792],
  A5: [419.53, 595.28],
};

export function ImagesToPdf() {
  const [images, setImages] = useState<ImageEntry[]>([]);
  const [pageSize, setPageSize] = useState<keyof typeof pageSizes | "fit">("A4");
  const [orientation, setOrientation] = useState<"portrait" | "landscape">("portrait");
  const [margin, setMargin] = useState(24);
  const [fit, setFit] = useState<"contain" | "cover">("contain");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ blob: Blob; name: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleFiles(incoming: File[]) {
    setError(null);
    const entries: ImageEntry[] = [];
    for (const file of incoming) {
      if (!file.type.startsWith("image/")) continue;
      const bitmap = await createImageBitmap(file);
      entries.push({ file, url: URL.createObjectURL(file), width: bitmap.width, height: bitmap.height });
      bitmap.close();
    }
    if (entries.length === 0) {
      setError("Choose image files (JPG, PNG, WebP or GIF).");
      return;
    }
    setImages((current) => [...current, ...entries]);
  }

  async function build() {
    setBusy(true);
    setError(null);
    try {
      const doc = await PDFDocument.create();
      doc.setProducer("Driflare");
      for (const image of images) {
        const raster = await rasteriseImage(image.file);
        const embedded =
          raster.kind === "png" ? await doc.embedPng(raster.bytes) : await doc.embedJpg(raster.bytes);

        if (pageSize === "fit") {
          const page = doc.addPage([raster.width, raster.height]);
          page.drawImage(embedded, { x: 0, y: 0, width: raster.width, height: raster.height });
          continue;
        }

        let [width, height] = pageSizes[pageSize];
        if (orientation === "landscape") [width, height] = [height, width];
        const page = doc.addPage([width, height]);
        const boxWidth = Math.max(width - margin * 2, 1);
        const boxHeight = Math.max(height - margin * 2, 1);
        const scale =
          fit === "contain"
            ? Math.min(boxWidth / embedded.width, boxHeight / embedded.height)
            : Math.max(boxWidth / embedded.width, boxHeight / embedded.height);
        const drawWidth = embedded.width * scale;
        const drawHeight = embedded.height * scale;
        page.drawImage(embedded, {
          x: (width - drawWidth) / 2,
          y: (height - drawHeight) / 2,
          width: drawWidth,
          height: drawHeight,
        });
      }
      const bytes = await doc.save();
      setResult({ blob: pdfBlob(bytes), name: "driflare-images.pdf" });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not build the PDF");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
      <div className="panel p-5">
        <div className="rounded-[var(--radius-panel)] border border-dashed border-line-strong bg-surface-2 px-4 py-6 text-center">
          <p className="text-[14px] font-medium">Add images</p>
          <p className="mt-1 text-[12.5px] text-ink-muted">JPG, PNG, WebP or GIF</p>
          <button type="button" className="btn btn-secondary btn-sm mt-3" onClick={() => document.getElementById("img2pdf")?.click()}>
            Browse files
          </button>
          <input
            id="img2pdf"
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(event) => {
              void handleFiles(Array.from(event.target.files ?? []));
              event.target.value = "";
            }}
          />
        </div>

        {images.length > 0 && (
          <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
            {images.map((image, index) => (
              <li key={`${image.file.name}-${index}`} className="group relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image.url}
                  alt=""
                  className="aspect-square w-full rounded-md border border-line object-cover"
                />
                <button
                  type="button"
                  className="absolute right-1 top-1 rounded-md bg-surface/90 px-1.5 py-0.5 text-[11px] shadow"
                  onClick={() => setImages(images.filter((_, i) => i !== index))}
                >
                  ✕
                </button>
                <p className="mono mt-1 truncate text-[10.5px] text-ink-muted">
                  {image.width}×{image.height}
                </p>
              </li>
            ))}
          </ul>
        )}
        {images.length > 1 && (
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setImages([...images].reverse())}
            >
              Reverse order
            </button>
          </div>
        )}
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
                { value: "fit", label: "Fit image" },
              ]}
            />
          </Field>
          {pageSize !== "fit" && (
            <>
              <Field label="Orientation">
                <Segmented
                  ariaLabel="Orientation"
                  value={orientation}
                  onChange={setOrientation}
                  options={[
                    { value: "portrait", label: "Portrait" },
                    { value: "landscape", label: "Landscape" },
                  ]}
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={`Margin — ${margin} pt`}>
                  <input
                    type="range"
                    min={0}
                    max={72}
                    value={margin}
                    onChange={(event) => setMargin(Number(event.target.value))}
                    className="w-full accent-[#087f5b]"
                  />
                </Field>
                <Field label="Image fit">
                  <Segmented
                    ariaLabel="Image fit"
                    value={fit}
                    onChange={setFit}
                    options={[
                      { value: "contain", label: "Fit inside" },
                      { value: "cover", label: "Fill page" },
                    ]}
                  />
                </Field>
              </div>
            </>
          )}
        </div>

        <button
          type="button"
          className="btn btn-primary mt-5"
          disabled={images.length === 0 || busy}
          onClick={() => void build()}
        >
          <Icon name="file" size={15} />
          Create PDF
        </button>
        {busy && <p className="mt-3 text-[13px] text-ink-muted">Building…</p>}
        {error && (
          <div className="mt-4">
            <Notice tone="error">{error}</Notice>
          </div>
        )}
        {result && !busy && (
          <div className="mt-4">
            <p className="text-[14px] font-medium">{result.name}</p>
            <p className="mono mt-0.5 text-[12.5px] text-ink-muted">
              {images.length} page{images.length === 1 ? "" : "s"} · {formatBytes(result.blob.size)}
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
