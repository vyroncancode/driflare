"use client";

import { PDFDocument } from "pdf-lib";

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value.toFixed(value >= 100 ? 0 : 1)} ${units[unit]}`;
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export async function loadPdf(file: File): Promise<PDFDocument> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  return PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false });
}

/** Re-encodes any browser-supported image into PNG or JPEG bytes pdf-lib can embed. */
export async function rasteriseImage(
  file: File,
  quality = 0.92,
): Promise<{ bytes: Uint8Array; kind: "png" | "jpg"; width: number; height: number }> {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Your browser could not decode this image");
  context.drawImage(bitmap, 0, 0);
  const hasAlpha = file.type === "image/png" || file.type === "image/webp";
  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob((result) => resolve(result), hasAlpha ? "image/png" : "image/jpeg", quality);
  });
  bitmap.close();
  if (!blob) throw new Error("Could not process the image");
  return {
    bytes: new Uint8Array(await blob.arrayBuffer()),
    kind: hasAlpha ? "png" : "jpg",
    width: canvas.width,
    height: canvas.height,
  };
}

/** Builds a PDF blob from pdf-lib output, normalising the buffer for TypeScript. */
export function pdfBlob(bytes: Uint8Array): Blob {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new Blob([copy.buffer as ArrayBuffer], { type: "application/pdf" });
}

export function pageSizeLabel(points: number): string {
  return `${(points / 72) * 25.4 | 0} mm wide`;
}
