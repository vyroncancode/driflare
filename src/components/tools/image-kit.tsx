"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FileDrop, Notice } from "@/components/ui";
import { formatBytes } from "@/lib/pdf";

export type LoadedImage = { file: File; bitmap: ImageBitmap; url: string };

export function useLoadedImage() {
  const [image, setImage] = useState<LoadedImage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const current = useRef<LoadedImage | null>(null);

  useEffect(() => {
    current.current = image;
  }, [image]);

  useEffect(
    () => () => {
      if (current.current) {
        current.current.bitmap.close();
        URL.revokeObjectURL(current.current.url);
      }
    },
    [],
  );

  const add = useCallback(async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file such as JPG, PNG, WebP, GIF or SVG.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const bitmap = await createImageBitmap(file);
      setImage((previous) => {
        previous?.bitmap.close();
        if (previous) URL.revokeObjectURL(previous.url);
        return { file, bitmap, url: URL.createObjectURL(file) };
      });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "This browser could not read the image");
    } finally {
      setLoading(false);
    }
  }, []);

  return { image, error, loading, add, setError };
}

export function ImagePicker({
  image,
  error,
  loading,
  onFiles,
  onClear,
  label = "Drop an image here",
}: {
  image: LoadedImage | null;
  error: string | null;
  loading: boolean;
  onFiles: (files: File[]) => void;
  onClear?: () => void;
  label?: string;
}) {
  return (
    <div className="grid gap-3">
      {!image ? (
        <FileDrop accept="image/*" onFiles={onFiles} label={label} hint="The file stays on your device." />
      ) : (
        <div>
          <div className="overflow-hidden rounded-[var(--radius-panel)] border border-line bg-surface-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image.url} alt="" className="mx-auto max-h-72 w-auto" />
          </div>
          <div className="mt-2 flex items-center justify-between gap-3">
            <p className="mono text-[12.5px] text-ink-muted">
              {image.bitmap.width} × {image.bitmap.height} · {formatBytes(image.file.size)}
            </p>
            {onClear && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={onClear}>
                Replace
              </button>
            )}
          </div>
        </div>
      )}
      {loading && <p className="text-[13px] text-ink-muted">Reading image…</p>}
      {error && <Notice tone="error">{error}</Notice>}
    </div>
  );
}

export function renderCanvas(
  width: number,
  height: number,
  paint: (context: CanvasRenderingContext2D) => void,
  type = "image/png",
  quality = 0.92,
): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const context = canvas.getContext("2d");
  if (!context) return Promise.reject(new Error("Canvas is not available"));
  context.imageSmoothingQuality = "high";
  paint(context);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not encode the image"))), type, quality);
  });
}

export function ResultDownload({
  blob,
  filename,
  note,
}: {
  blob: Blob | null;
  filename: string;
  note?: string;
}) {
  const [href, setHref] = useState<string | null>(null);

  useEffect(() => {
    if (!blob) {
      setHref(null);
      return;
    }
    const url = URL.createObjectURL(blob);
    setHref(url);
    return () => URL.revokeObjectURL(url);
  }, [blob]);

  if (!blob || !href) return null;

  return (
    <div className="panel-sunken mt-4 p-4">
      <p className="text-[14px] font-medium">{filename}</p>
      <p className="mono mt-1 text-[12.5px] text-ink-muted">
        {formatBytes(blob.size)}
        {note ? ` · ${note}` : ""}
      </p>
      <a href={href} download={filename} className="btn btn-primary mt-3">
        Download
      </a>
    </div>
  );
}
