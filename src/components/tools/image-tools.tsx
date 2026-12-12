"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Field, Notice, Segmented, Stat } from "@/components/ui";
import { Icon } from "@/components/icons";
import { FileDrop } from "@/components/ui";
import { formatBytes } from "@/lib/pdf";

type Loaded = { file: File; bitmap: ImageBitmap; url: string };

async function load(file: File): Promise<Loaded> {
  const bitmap = await createImageBitmap(file);
  return { file, bitmap, url: URL.createObjectURL(file) };
}

function useImage() {
  const [image, setImage] = useState<Loaded | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const add = useCallback(async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file such as JPG, PNG, WebP or GIF.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const loaded = await load(file);
      setImage((current) => {
        current?.bitmap.close();
        if (current) URL.revokeObjectURL(current.url);
        return loaded;
      });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Your browser could not read this image");
    } finally {
      setLoading(false);
    }
  }, []);

  const clear = useCallback(() => {
    setImage((current) => {
      current?.bitmap.close();
      if (current) URL.revokeObjectURL(current.url);
      return null;
    });
  }, []);

  return { image, error, loading, add, clear, setError };
}

function renderToBlob(
  bitmap: ImageBitmap,
  width: number,
  height: number,
  type: string,
  quality: number,
  background?: string,
): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const context = canvas.getContext("2d");
  if (!context) return Promise.reject(new Error("Canvas is not supported in this browser"));
  if (background) {
    context.fillStyle = background;
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Could not encode this image"))),
      type,
      quality,
    );
  });
}

const presets: { label: string; width: number; height: number }[] = [
  { label: "1080 × 1080", width: 1080, height: 1080 },
  { label: "1080 × 1350", width: 1080, height: 1350 },
  { label: "1200 × 630", width: 1200, height: 630 },
  { label: "1920 × 1080", width: 1920, height: 1080 },
  { label: "800 × 600", width: 800, height: 600 },
  { label: "256 × 256", width: 256, height: 256 },
];

export function ImageResizer() {
  const { image, error, loading, add, clear } = useImage();
  const [width, setWidth] = useState(1200);
  const [height, setHeight] = useState(800);
  const [keepRatio, setKeepRatio] = useState(true);
  const [format, setFormat] = useState("image/jpeg");
  const [quality, setQuality] = useState(0.9);
  const [result, setResult] = useState<{ blob: Blob; name: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (image) {
      setWidth(image.bitmap.width);
      setHeight(image.bitmap.height);
      setResult(null);
    }
  }, [image]);

  async function run() {
    if (!image) return;
    setBusy(true);
    try {
      const blob = await renderToBlob(image.bitmap, width, height, format, quality);
      const extension = format.split("/")[1].replace("jpeg", "jpg");
      setResult({ blob, name: `${image.file.name.replace(/\.\w+$/, "")}-${width}x${height}.${extension}` });
    } finally {
      setBusy(false);
    }
  }

  const ratio = image ? image.bitmap.width / image.bitmap.height : 1;

  return (
    <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
      <div className="panel p-5">
        {!image ? (
          <FileDrop
            accept="image/*"
            onFiles={add}
            label="Drop an image here"
            hint="Your image stays on this device."
          />
        ) : (
          <>
            <div className="overflow-hidden rounded-[var(--radius-panel)] border border-line bg-surface-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image.url} alt="" className="mx-auto max-h-72 w-auto" />
            </div>
            <p className="mono mt-2 text-[12.5px] text-ink-muted">
              {image.file.name} · {image.bitmap.width} × {image.bitmap.height} ·{" "}
              {formatBytes(image.file.size)}
            </p>
          </>
        )}
        {loading && <p className="mt-3 text-[13px] text-ink-muted">Reading image…</p>}
        {error && (
          <div className="mt-3">
            <Notice tone="error">{error}</Notice>
          </div>
        )}
        {image && (
          <button type="button" className="btn btn-ghost btn-sm mt-3" onClick={clear}>
            Choose another image
          </button>
        )}
      </div>

      <div className="panel p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Width (px)">
            <input
              className="input mono"
              inputMode="numeric"
              value={width}
              onChange={(event) => {
                const next = Number(event.target.value.replace(/\D/g, ""));
                setWidth(next);
                if (keepRatio) setHeight(Math.round(next / ratio));
              }}
            />
          </Field>
          <Field label="Height (px)">
            <input
              className="input mono"
              inputMode="numeric"
              value={height}
              onChange={(event) => {
                const next = Number(event.target.value.replace(/\D/g, ""));
                setHeight(next);
                if (keepRatio) setWidth(Math.round(next * ratio));
              }}
            />
          </Field>
        </div>
        <label className="mt-3 flex items-center gap-2.5 text-[13.5px]">
          <input
            type="checkbox"
            className="h-4 w-4 accent-[#087f5b]"
            checked={keepRatio}
            onChange={(event) => setKeepRatio(event.target.checked)}
          />
          Keep the aspect ratio
        </label>

        <div className="mt-4">
          <span className="label">Presets</span>
          <div className="flex flex-wrap gap-2">
            {presets.map((preset) => (
              <button
                key={preset.label}
                type="button"
                className="chip"
                onClick={() => {
                  setWidth(preset.width);
                  setHeight(preset.height);
                  setKeepRatio(false);
                }}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Format">
            <select className="select" value={format} onChange={(event) => setFormat(event.target.value)}>
              <option value="image/jpeg">JPEG</option>
              <option value="image/png">PNG</option>
              <option value="image/webp">WebP</option>
            </select>
          </Field>
          {format !== "image/png" && (
            <Field label={`Quality — ${Math.round(quality * 100)}%`}>
              <input
                type="range"
                min={0.3}
                max={1}
                step={0.01}
                value={quality}
                onChange={(event) => setQuality(Number(event.target.value))}
                className="w-full accent-[#087f5b]"
              />
            </Field>
          )}
        </div>

        <button
          type="button"
          className="btn btn-primary mt-5"
          disabled={!image || busy}
          onClick={() => void run()}
        >
          <Icon name="image" size={15} />
          Resize
        </button>

        {result && (
          <div className="panel-sunken mt-4 p-4">
            <p className="text-[14px] font-medium">{result.name}</p>
            <p className="mono mt-1 text-[12.5px] text-ink-muted">
              {formatBytes(result.blob.size)} ·{" "}
              {image ? `${Math.round((result.blob.size / image.file.size) * 100)}% of original` : ""}
            </p>
            <a href={URL.createObjectURL(result.blob)} download={result.name} className="btn btn-primary mt-3">
              <Icon name="download" size={15} />
              Download
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

export function ImageCompressor() {
  const { image, error, loading, add, clear } = useImage();
  const [quality, setQuality] = useState(0.7);
  const [maxWidth, setMaxWidth] = useState(1600);
  const [format, setFormat] = useState("image/webp");
  const [estimate, setEstimate] = useState<Blob | null>(null);

  useEffect(() => {
    if (!image) {
      setEstimate(null);
      return;
    }
    const width = Math.min(image.bitmap.width, maxWidth);
    const scale = width / image.bitmap.width;
    const height = image.bitmap.height * scale;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      void renderToBlob(image.bitmap, width, height, format, quality).then((blob) => {
        if (!cancelled) setEstimate(blob);
      });
    }, 180);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [image, quality, maxWidth, format]);

  return (
    <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
      <div className="panel p-5">
        {!image ? (
          <FileDrop accept="image/*" onFiles={add} label="Drop an image here" />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <figure className="overflow-hidden rounded-[var(--radius-panel)] border border-line">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image.url} alt="Original" className="h-44 w-full object-contain bg-surface-2" />
              <figcaption className="mono border-t border-line px-3 py-2 text-[12px] text-ink-muted">
                Original · {formatBytes(image.file.size)}
              </figcaption>
            </figure>
            <figure className="overflow-hidden rounded-[var(--radius-panel)] border border-line">
              {estimate && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={URL.createObjectURL(estimate)}
                  alt="Compressed"
                  className="h-44 w-full object-contain bg-surface-2"
                />
              )}
              <figcaption className="mono border-t border-line px-3 py-2 text-[12px] text-ink-muted">
                {estimate ? `Compressed · ${formatBytes(estimate.size)}` : "Compressed · calculating"}
              </figcaption>
            </figure>
          </div>
        )}
        {loading && <p className="mt-3 text-[13px] text-ink-muted">Reading image…</p>}
        {error && (
          <div className="mt-3">
            <Notice tone="error">{error}</Notice>
          </div>
        )}
        {image && (
          <button type="button" className="btn btn-ghost btn-sm mt-3" onClick={clear}>
            Choose another image
          </button>
        )}
      </div>

      <div className="panel p-5">
        <div className="grid gap-4">
          <Field label={`Quality — ${Math.round(quality * 100)}%`}>
            <input
              type="range"
              min={0.2}
              max={0.95}
              step={0.01}
              value={quality}
              onChange={(event) => setQuality(Number(event.target.value))}
              className="w-full accent-[#087f5b]"
            />
          </Field>
          <Field label={`Maximum width — ${maxWidth} px`} hint="Larger images are scaled down before encoding.">
            <input
              type="range"
              min={320}
              max={4000}
              step={40}
              value={maxWidth}
              onChange={(event) => setMaxWidth(Number(event.target.value))}
              className="w-full accent-[#087f5b]"
            />
          </Field>
          <Field label="Format">
            <select className="select" value={format} onChange={(event) => setFormat(event.target.value)}>
              <option value="image/webp">WebP — smallest</option>
              <option value="image/jpeg">JPEG — widest support</option>
            </select>
          </Field>
        </div>

        {image && estimate && (
          <div className="panel-sunken mt-5 p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <Stat label="Original" value={formatBytes(image.file.size)} />
              <Stat
                label="Compressed"
                value={formatBytes(estimate.size)}
                sub={`${Math.max(0, Math.round((1 - estimate.size / image.file.size) * 100))}% smaller`}
              />
            </div>
            <a
              href={URL.createObjectURL(estimate)}
              download={`${image.file.name.replace(/\.\w+$/, "")}-compressed.${
                format === "image/webp" ? "webp" : "jpg"
              }`}
              className="btn btn-primary mt-4"
            >
              <Icon name="download" size={15} />
              Download compressed image
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

export function ImageConverter() {
  const { image, error, loading, add, clear } = useImage();
  const [format, setFormat] = useState("image/png");
  const [background, setBackground] = useState("#ffffff");
  const [result, setResult] = useState<{ blob: Blob; name: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function run() {
    if (!image) return;
    setBusy(true);
    try {
      const flatten = format === "image/jpeg";
      const blob = await renderToBlob(
        image.bitmap,
        image.bitmap.width,
        image.bitmap.height,
        format,
        0.95,
        flatten ? background : undefined,
      );
      const extension = format.split("/")[1].replace("jpeg", "jpg");
      setResult({
        blob,
        name: `${image.file.name.replace(/\.\w+$/, "")}.${extension}`,
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
      <div className="panel p-5">
        {!image ? (
          <FileDrop accept="image/*" onFiles={add} label="Drop an image here" />
        ) : (
          <>
            <div className="overflow-hidden rounded-[var(--radius-panel)] border border-line bg-surface-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image.url} alt="" className="mx-auto max-h-72 w-auto" />
            </div>
            <p className="mono mt-2 text-[12.5px] text-ink-muted">
              {image.file.name} · {image.file.type || "unknown type"} · {image.bitmap.width} ×{" "}
              {image.bitmap.height}
            </p>
            <button type="button" className="btn btn-ghost btn-sm mt-3" onClick={clear}>
              Choose another image
            </button>
          </>
        )}
        {loading && <p className="mt-3 text-[13px] text-ink-muted">Reading image…</p>}
        {error && (
          <div className="mt-3">
            <Notice tone="error">{error}</Notice>
          </div>
        )}
      </div>

      <div className="panel p-5">
        <Field label="Convert to">
          <Segmented
            ariaLabel="Target format"
            value={format}
            onChange={setFormat}
            options={[
              { value: "image/png", label: "PNG" },
              { value: "image/jpeg", label: "JPEG" },
              { value: "image/webp", label: "WebP" },
            ]}
          />
        </Field>
        {format === "image/jpeg" && (
          <Field label="Background for transparency" className="mt-4">
            <input
              type="color"
              className="input h-10 p-1"
              value={background}
              onChange={(event) => setBackground(event.target.value)}
            />
          </Field>
        )}
        <button
          type="button"
          className="btn btn-primary mt-5"
          disabled={!image || busy}
          onClick={() => void run()}
        >
          <Icon name="image" size={15} />
          Convert
        </button>
        {result && (
          <div className="panel-sunken mt-4 p-4">
            <p className="text-[14px] font-medium">{result.name}</p>
            <p className="mono mt-1 text-[12.5px] text-ink-muted">{formatBytes(result.blob.size)}</p>
            <a href={URL.createObjectURL(result.blob)} download={result.name} className="btn btn-primary mt-3">
              <Icon name="download" size={15} />
              Download
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

export function ImageMetadata() {
  const { image, error, loading, add } = useImage();
  const stats = useMemo(() => {
    if (!image) return null;
    const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
    const divisor = gcd(image.bitmap.width, image.bitmap.height) || 1;
    return {
      ratio: `${image.bitmap.width / divisor}:${image.bitmap.height / divisor}`,
      decimal: (image.bitmap.width / image.bitmap.height).toFixed(3),
      megapixels: ((image.bitmap.width * image.bitmap.height) / 1_000_000).toFixed(2),
      orientation:
        image.bitmap.width > image.bitmap.height
          ? "Landscape"
          : image.bitmap.height > image.bitmap.width
            ? "Portrait"
            : "Square",
    };
  }, [image]);

  return (
    <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
      <div className="panel p-5">
        {!image ? (
          <FileDrop accept="image/*" onFiles={add} label="Drop an image here" />
        ) : (
          <div className="overflow-hidden rounded-[var(--radius-panel)] border border-line bg-surface-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image.url} alt="" className="mx-auto max-h-80 w-auto" />
          </div>
        )}
        {loading && <p className="mt-3 text-[13px] text-ink-muted">Reading image…</p>}
        {error && (
          <div className="mt-3">
            <Notice tone="error">{error}</Notice>
          </div>
        )}
      </div>

      <div className="panel p-5">
        {image ? (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <Stat label="Width" value={`${image.bitmap.width} px`} />
              <Stat label="Height" value={`${image.bitmap.height} px`} />
              <Stat label="File size" value={formatBytes(image.file.size)} />
              <Stat label="Aspect ratio" value={stats?.ratio ?? "—"} sub={stats?.decimal} />
              <Stat label="Megapixels" value={stats?.megapixels ?? "—"} />
              <Stat label="Orientation" value={stats?.orientation ?? "—"} />
            </div>
            <dl className="mt-5 divide-y divide-line border-y border-line text-[13.5px]">
              <div className="flex gap-4 py-2">
                <dt className="w-32 shrink-0 text-ink-muted">MIME type</dt>
                <dd className="mono">{image.file.type || "not reported by browser"}</dd>
              </div>
              <div className="flex gap-4 py-2">
                <dt className="w-32 shrink-0 text-ink-muted">Last modified</dt>
                <dd className="mono">{new Date(image.file.lastModified).toLocaleString()}</dd>
              </div>
              <div className="flex gap-4 py-2">
                <dt className="w-32 shrink-0 text-ink-muted">File name</dt>
                <dd className="break-all">{image.file.name}</dd>
              </div>
            </dl>
            <p className="mt-4 text-[12.5px] leading-relaxed text-ink-muted">
              Dimensions are reported after the browser applies any EXIF rotation stored in the
              file. Driflare does not read camera serial numbers or location tags.
            </p>
          </>
        ) : (
          <Notice>Add an image to inspect it.</Notice>
        )}
      </div>
    </div>
  );
}
