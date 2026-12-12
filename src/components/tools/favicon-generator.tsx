"use client";

import { useCallback, useEffect, useState } from "react";
import { Notice } from "@/components/ui";
import { Icon } from "@/components/icons";
import { FileDrop } from "@/components/ui";
import { downloadBlob } from "@/lib/pdf";

const sizes = [16, 32, 48, 96, 180, 512];

export function FaviconGenerator() {
  const [bitmap, setBitmap] = useState<ImageBitmap | null>(null);
  const [icons, setIcons] = useState<{ size: number; blob: Blob }[]>([]);
  const [padding, setPadding] = useState(0);
  const [background, setBackground] = useState("#087f5b");
  const [error, setError] = useState<string | null>(null);

  const build = useCallback(
    async (source: ImageBitmap, pad: number, bg: string) => {
      const results: { size: number; blob: Blob }[] = [];
      for (const size of sizes) {
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const context = canvas.getContext("2d");
        if (!context) continue;
        if (bg !== "transparent") {
          context.fillStyle = bg;
          context.fillRect(0, 0, size, size);
        }
        const inset = (size * pad) / 100;
        const target = size - inset * 2;
        const scale = Math.min(target / source.width, target / source.height);
        const width = source.width * scale;
        const height = source.height * scale;
        context.imageSmoothingQuality = "high";
        context.drawImage(source, (size - width) / 2, (size - height) / 2, width, height);
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, "image/png"),
        );
        if (blob) results.push({ size, blob });
      }
      setIcons(results);
    },
    [],
  );

  useEffect(() => {
    if (bitmap) void build(bitmap, padding, background);
  }, [bitmap, padding, background, build]);

  async function handleFiles(files: File[]) {
    const file = files[0];
    if (!file) return;
    setError(null);
    try {
      const next = await createImageBitmap(file);
      setBitmap(next);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not read this image");
    }
  }

  async function downloadZip() {
    const JSZip = (await import("jszip")).default;
    const zip = new JSZip();
    const folder = zip.folder("favicons");
    icons.forEach((icon) => {
      folder?.file(`favicon-${icon.size}.png`, icon.blob);
    });
    folder?.file("README.txt", htmlSnippet());
    const blob = await zip.generateAsync({ type: "blob" });
    downloadBlob(blob, "driflare-favicons.zip");
  }

  function htmlSnippet() {
    return [
      '<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">',
      '<link rel="icon" href="/favicon-16.png" sizes="16x16" type="image/png">',
      '<link rel="apple-touch-icon" href="/favicon-180.png">',
      '<link rel="icon" href="/favicon-512.png" type="image/png">',
    ].join("\n");
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
      <div className="panel p-5">
        {!bitmap ? (
          <FileDrop accept="image/*" onFiles={handleFiles} label="Drop a square logo" hint="512 × 512 or larger works best." />
        ) : (
          <div className="flex flex-col items-center gap-3">
            <div className="grid grid-cols-3 gap-4 sm:grid-cols-6">
              {icons.map((icon) => (
                <figure key={icon.size} className="text-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={URL.createObjectURL(icon.blob)}
                    alt={`${icon.size} pixels`}
                    width={icon.size > 96 ? 96 : icon.size}
                    height={icon.size > 96 ? 96 : icon.size}
                    className="mx-auto rounded border border-line bg-surface-2"
                  />
                  <figcaption className="mono mt-1 text-[11px] text-ink-muted">{icon.size}</figcaption>
                </figure>
              ))}
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setBitmap(null);
                setIcons([]);
              }}
            >
              Choose another image
            </button>
          </div>
        )}
        {error && (
          <div className="mt-3">
            <Notice tone="error">{error}</Notice>
          </div>
        )}
      </div>

      <div className="panel p-5">
        <label className="flex items-center justify-between text-[13.5px]">
          Inner padding
          <span className="mono">{padding}%</span>
        </label>
        <input
          type="range"
          min={0}
          max={25}
          value={padding}
          onChange={(event) => setPadding(Number(event.target.value))}
          className="mt-2 w-full accent-[#087f5b]"
        />
        <label className="mt-4 flex items-center justify-between text-[13.5px]">
          Background
          <span className="mono">{background === "transparent" ? "transparent" : background}</span>
        </label>
        <div className="mt-2 flex items-center gap-2">
          <input
            type="color"
            className="input h-9 w-14 p-1"
            value={background === "transparent" ? "#ffffff" : background}
            onChange={(event) => setBackground(event.target.value)}
          />
          <button
            type="button"
            className={`chip ${background === "transparent" ? "chip-active" : ""}`}
            onClick={() => setBackground("transparent")}
          >
            Transparent
          </button>
        </div>

        <button
          type="button"
          className="btn btn-primary mt-5"
          disabled={icons.length === 0}
          onClick={() => void downloadZip()}
        >
          <Icon name="download" size={15} />
          Download ZIP
        </button>

        <h2 className="mt-6 text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">
          HTML to paste in your page
        </h2>
        <pre className="mono mt-2 overflow-x-auto rounded-[var(--radius-panel)] border border-line bg-surface-2 px-3 py-2.5 text-[12px] leading-relaxed">
{htmlSnippet()}
        </pre>
        <p className="mt-3 text-[12.5px] text-ink-muted">
          Files are generated locally and nothing is uploaded.
        </p>
      </div>
    </div>
  );
}
