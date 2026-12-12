"use client";

import { useEffect, useRef, useState } from "react";
import { Field, Notice } from "@/components/ui";
import { Icon } from "@/components/icons";
import { FileDrop } from "@/components/ui";
import { formatBytes } from "@/lib/pdf";

type Selection = { x: number; y: number; width: number; height: number };

const ratios: { label: string; value: number | null }[] = [
  { label: "Free", value: null },
  { label: "1:1", value: 1 },
  { label: "4:3", value: 4 / 3 },
  { label: "3:2", value: 3 / 2 },
  { label: "16:9", value: 16 / 9 },
];

export function ImageCropper() {
  const [bitmap, setBitmap] = useState<ImageBitmap | null>(null);
  const [name, setName] = useState("");
  const [selection, setSelection] = useState<Selection>({ x: 0, y: 0, width: 0, height: 0 });
  const [ratio, setRatio] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; filename: string } | null>(null);
  
  const startRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    return () => bitmap?.close();
  }, [bitmap]);

  async function handleFiles(files: File[]) {
    const file = files[0];
    if (!file) return;
    setError(null);
    try {
      const next = await createImageBitmap(file);
      setBitmap(next);
      setName(file.name);
      setSelection({ x: 0, y: 0, width: next.width, height: next.height });
      setResult(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not read this image");
    }
  }

  function onPointerDown(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!bitmap) return;
    const element = event.currentTarget;
    const rect = element.getBoundingClientRect();
    const scaleX = bitmap.width / rect.width;
    const scaleY = bitmap.height / rect.height;
    const x = (event.clientX - rect.left) * scaleX;
    const y = (event.clientY - rect.top) * scaleY;
    startRef.current = { x, y };
    setDragging(true);
    setSelection({ x, y, width: 0, height: 0 });
  }

  function onPointerMove(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!dragging || !startRef.current || !bitmap) return;
    const element = event.currentTarget;
    const rect = element.getBoundingClientRect();
    const scaleX = bitmap.width / rect.width;
    const scaleY = bitmap.height / rect.height;
    const currentX = (event.clientX - rect.left) * scaleX;
    const currentY = (event.clientY - rect.top) * scaleY;
    let width = currentX - startRef.current.x;
    let height = currentY - startRef.current.y;
    if (ratio !== null && width !== 0) {
      height = (width / ratio) * (scaleX / scaleY);
    }
    const x = width < 0 ? startRef.current.x + width : startRef.current.x;
    const y = height < 0 ? startRef.current.y + height : startRef.current.y;
    setSelection({
      x: Math.max(0, x),
      y: Math.max(0, y),
      width: Math.min(Math.abs(width), bitmap.width - Math.max(0, x)),
      height: Math.min(Math.abs(height), bitmap.height - Math.max(0, y)),
    });
  }

  function finishDrag() {
    setDragging(false);
    startRef.current = null;
  }

  async function crop() {
    if (!bitmap || selection.width < 1 || selection.height < 1) return;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(selection.width);
    canvas.height = Math.round(selection.height);
    const context = canvas.getContext("2d");
    if (!context) return;
    context.drawImage(
      bitmap,
      Math.round(selection.x),
      Math.round(selection.y),
      canvas.width,
      canvas.height,
      0,
      0,
      canvas.width,
      canvas.height,
    );
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) return;
    setResult({
      blob,
      filename: `${name.replace(/\.\w+$/, "")}-cropped.png`,
    });
  }

  const previewScale = 0.35;

  return (
    <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
      <div className="panel p-5">
        {!bitmap ? (
          <FileDrop accept="image/*" onFiles={handleFiles} label="Drop an image to crop" />
        ) : (
          <div className="relative inline-block">
            <div
              className="relative max-h-[420px] select-none"
              style={{ touchAction: "none" }}
            >
              <CanvasPreview bitmap={bitmap} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={finishDrag} selection={selection} />
            </div>
            <p className="mono mt-2 text-[12.5px] text-ink-muted">
              {bitmap.width} × {bitmap.height} px
            </p>
          </div>
        )}
        {error && (
          <div className="mt-3">
            <Notice tone="error">{error}</Notice>
          </div>
        )}
        <p className="mt-3 text-[12.5px] text-ink-muted">
          Drag on the image to select the area you want to keep.
        </p>
      </div>

      <div className="panel p-5">
        <Field label="Aspect ratio">
          <div className="flex flex-wrap gap-2">
            {ratios.map((item) => (
              <button
                key={item.label}
                type="button"
                className={`chip ${ratio === item.value ? "chip-active" : ""}`}
                onClick={() => {
                  setRatio(item.value);
                  if (item.value !== null && bitmap) {
                    const width = Math.min(bitmap.width, Math.round(bitmap.height * item.value));
                    setSelection({
                      x: 0,
                      y: 0,
                      width,
                      height: Math.round(width / item.value),
                    });
                  }
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </Field>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <Field label="X">
            <input
              className="input mono"
              inputMode="numeric"
              value={Math.round(selection.x)}
              onChange={(event) =>
                setSelection({ ...selection, x: Number(event.target.value.replace(/\D/g, "")) || 0 })
              }
            />
          </Field>
          <Field label="Y">
            <input
              className="input mono"
              inputMode="numeric"
              value={Math.round(selection.y)}
              onChange={(event) =>
                setSelection({ ...selection, y: Number(event.target.value.replace(/\D/g, "")) || 0 })
              }
            />
          </Field>
          <Field label="Width">
            <input
              className="input mono"
              inputMode="numeric"
              value={Math.round(selection.width)}
              onChange={(event) =>
                setSelection({ ...selection, width: Number(event.target.value.replace(/\D/g, "")) || 0 })
              }
            />
          </Field>
          <Field label="Height">
            <input
              className="input mono"
              inputMode="numeric"
              value={Math.round(selection.height)}
              onChange={(event) =>
                setSelection({ ...selection, height: Number(event.target.value.replace(/\D/g, "")) || 0 })
              }
            />
          </Field>
        </div>

        <button
          type="button"
          className="btn btn-primary mt-5"
          disabled={!bitmap || selection.width < 1 || selection.height < 1}
          onClick={() => void crop()}
        >
          <Icon name="image" size={15} />
          Crop image
        </button>

        {result && (
          <div className="panel-sunken mt-4 p-4">
            <p className="text-[14px] font-medium">{result.filename}</p>
            <p className="mono mt-1 text-[12.5px] text-ink-muted">{formatBytes(result.blob.size)}</p>
            <div className="mt-3 overflow-hidden rounded-md border border-line">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={URL.createObjectURL(result.blob)}
                alt="Cropped preview"
                style={{ maxWidth: `${previewScale * 100}%` }}
              />
            </div>
            <a href={URL.createObjectURL(result.blob)} download={result.filename} className="btn btn-primary mt-3">
              <Icon name="download" size={15} />
              Download PNG
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

function CanvasPreview({
  bitmap,
  selection,
  onPointerDown,
  onPointerMove,
  onPointerUp,
}: {
  bitmap: ImageBitmap;
  selection: Selection;
  onPointerDown: (event: React.PointerEvent<HTMLCanvasElement>) => void;
  onPointerMove: (event: React.PointerEvent<HTMLCanvasElement>) => void;
  onPointerUp: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const width = Math.min(bitmap.width, 560);
  const scale = width / bitmap.width;
  const height = bitmap.height * scale;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext("2d");
    if (!context) return;
    context.drawImage(bitmap, 0, 0);
    context.fillStyle = "rgba(9,11,10,0.45)";
    context.beginPath();
    context.rect(0, 0, bitmap.width, bitmap.height);
    context.rect(
      selection.x + selection.width,
      selection.y,
      -selection.width,
      selection.height,
    );
    context.fill("evenodd");
    context.strokeStyle = "#087f5b";
    context.lineWidth = Math.max(2, bitmap.width / 300);
    context.strokeRect(selection.x, selection.y, selection.width, selection.height);
  }, [bitmap, selection]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width, height }}
      className="cursor-crosshair rounded-[var(--radius-panel)] border border-line"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
    />
  );
}
