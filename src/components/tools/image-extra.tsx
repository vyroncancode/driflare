"use client";

import { useEffect, useMemo, useState } from "react";
import { CopyButton, Field, Notice, Segmented, Stat } from "@/components/ui";
import { Icon } from "@/components/icons";
import { ImagePicker, ResultDownload, renderCanvas, useLoadedImage } from "./image-kit";

/* ---------------------------------------------------------------- effects */

const filters = [
  { key: "grayscale", label: "Grayscale", unit: "%" },
  { key: "sepia", label: "Sepia", unit: "%" },
  { key: "blur", label: "Blur", unit: "px" },
  { key: "brightness", label: "Brightness", unit: "%" },
  { key: "contrast", label: "Contrast", unit: "%" },
  { key: "saturate", label: "Saturation", unit: "%" },
  { key: "invert", label: "Invert", unit: "%" },
] as const;

export function ImageEffects() {
  const { image, error, loading, add } = useLoadedImage();
  const [values, setValues] = useState<Record<string, number>>({
    grayscale: 0,
    sepia: 0,
    blur: 0,
    brightness: 100,
    contrast: 100,
    saturate: 100,
    invert: 0,
  });
  const [blob, setBlob] = useState<Blob | null>(null);
  const [busy, setBusy] = useState(false);

  const css = filters
    .filter((filter) => values[filter.key] !== (filter.key === "blur" ? 0 : filter.key === "grayscale" || filter.key === "sepia" || filter.key === "invert" ? 0 : 100))
    .map((filter) => `${filter.key}(${values[filter.key]}${filter.unit})`)
    .join(" ");

  useEffect(() => {
    if (!image) return;
    setBusy(true);
    const timer = window.setTimeout(() => {
      void renderCanvas(
        image.bitmap.width,
        image.bitmap.height,
        (context) => {
          context.filter = css || "none";
          context.drawImage(image.bitmap, 0, 0);
        },
        "image/jpeg",
        0.92,
      )
        .then(setBlob)
        .finally(() => setBusy(false));
    }, 200);
    return () => window.clearTimeout(timer);
  }, [image, css]);

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
      <div className="panel p-5">
        <ImagePicker image={image} error={error} loading={loading} onFiles={add} label="Drop an image to filter" />
      </div>
      <div className="panel p-5">
        <div className="grid gap-3">
          {filters.map((filter) => (
            <label key={filter.key} className="block">
              <span className="flex items-center justify-between text-[13px] text-ink-soft">
                {filter.label}
                <span className="mono text-[12px] text-ink-muted">
                  {values[filter.key]}
                  {filter.unit}
                </span>
              </span>
              <input
                type="range"
                min={filter.key === "blur" ? 0 : filter.key === "brightness" || filter.key === "contrast" || filter.key === "saturate" ? 0 : 0}
                max={filter.key === "blur" ? 20 : filter.key === "brightness" || filter.key === "contrast" || filter.key === "saturate" ? 200 : 100}
                value={values[filter.key]}
                onChange={(event) => setValues({ ...values, [filter.key]: Number(event.target.value) })}
                className="w-full accent-[#087f5b]"
              />
            </label>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setValues({ grayscale: 0, sepia: 0, blur: 0, brightness: 100, contrast: 100, saturate: 100, invert: 0 })}
          >
            Reset filters
          </button>
          <CopyButton value={`filter: ${css || "none"};`} label="Copy CSS filter" />
        </div>
        {busy && <p className="mt-3 text-[13px] text-ink-muted">Rendering…</p>}
        <ResultDownload blob={image ? blob : null} filename={`${image?.file.name.replace(/\.\w+$/, "") ?? "image"}-filtered.jpg`} />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- watermark */

export function ImageWatermark() {
  const { image, error, loading, add } = useLoadedImage();
  const [text, setText] = useState("© Driflare");
  const [position, setPosition] = useState<"tl" | "tr" | "c" | "bl" | "br">("br");
  const [size, setSize] = useState(5);
  const [opacity, setOpacity] = useState(60);
  const [color, setColor] = useState("#ffffff");
  const [blob, setBlob] = useState<Blob | null>(null);

  useEffect(() => {
    if (!image || !text.trim()) {
      setBlob(null);
      return;
    }
    const timer = window.setTimeout(() => {
      void renderCanvas(
        image.bitmap.width,
        image.bitmap.height,
        (context) => {
          context.drawImage(image.bitmap, 0, 0);
          const fontSize = Math.max(12, (image.bitmap.width * size) / 100);
          context.font = `600 ${fontSize}px Inter, sans-serif`;
          context.fillStyle = color;
          context.globalAlpha = opacity / 100;
          const metrics = context.measureText(text);
          const pad = fontSize * 0.8;
          const x =
            position === "tl" || position === "bl" ? pad : position === "c" ? (image.bitmap.width - metrics.width) / 2 : image.bitmap.width - metrics.width - pad;
          const y =
            position === "tl" || position === "tr" ? pad + fontSize : position === "c" ? (image.bitmap.height + fontSize) / 2 : image.bitmap.height - pad;
          context.fillText(text, x, y);
        },
        "image/png",
      ).then(setBlob);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [image, text, position, size, opacity, color]);

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
      <div className="panel p-5">
        <ImagePicker image={image} error={error} loading={loading} onFiles={add} label="Drop an image" />
      </div>
      <div className="panel p-5">
        <Field label="Watermark text">
          <input className="input" value={text} onChange={(event) => setText(event.target.value)} maxLength={80} />
        </Field>
        <Field label="Position" className="mt-3">
          <Segmented
            ariaLabel="Position"
            value={position}
            onChange={setPosition}
            options={[
              { value: "tl", label: "Top left" },
              { value: "c", label: "Centre" },
              { value: "br", label: "Bottom right" },
            ]}
          />
        </Field>
        <div className="mt-3 flex flex-wrap gap-2">
          {(["tr", "bl"] as const).map((value) => (
            <button key={value} type="button" className={`chip ${position === value ? "chip-active" : ""}`} onClick={() => setPosition(value)}>
              {value === "tr" ? "Top right" : "Bottom left"}
            </button>
          ))}
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Field label={`Size — ${size}% of width`}>
            <input type="range" min={2} max={14} value={size} onChange={(e) => setSize(Number(e.target.value))} className="w-full accent-[#087f5b]" />
          </Field>
          <Field label={`Opacity — ${opacity}%`}>
            <input type="range" min={10} max={100} value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} className="w-full accent-[#087f5b]" />
          </Field>
        </div>
        <Field label="Text colour" className="mt-3">
          <input type="color" className="input h-10 p-1" value={color} onChange={(e) => setColor(e.target.value)} />
        </Field>
        <ResultDownload blob={image ? blob : null} filename={`${image?.file.name.replace(/\.\w+$/, "") ?? "image"}-watermarked.png`} />
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- transform */

export function ImageTransform() {
  const { image, error, loading, add } = useLoadedImage();
  const [rotation, setRotation] = useState(0);
  const [flipX, setFlipX] = useState(false);
  const [flipY, setFlipY] = useState(false);
  const [blob, setBlob] = useState<Blob | null>(null);

  useEffect(() => {
    if (!image) return;
    const swap = rotation === 90 || rotation === 270;
    const width = swap ? image.bitmap.height : image.bitmap.width;
    const height = swap ? image.bitmap.width : image.bitmap.height;
    void renderCanvas(width, height, (context) => {
      context.translate(width / 2, height / 2);
      context.rotate((rotation * Math.PI) / 180);
      context.scale(flipX ? -1 : 1, flipY ? -1 : 1);
      context.drawImage(image.bitmap, -image.bitmap.width / 2, -image.bitmap.height / 2);
    }, "image/png").then(setBlob);
  }, [image, rotation, flipX, flipY]);

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
      <div className="panel p-5">
        <ImagePicker image={image} error={error} loading={loading} onFiles={add} label="Drop an image to rotate" />
      </div>
      <div className="panel p-5">
        <span className="label">Rotation</span>
        <div className="flex flex-wrap gap-2">
          {[0, 90, 180, 270].map((value) => (
            <button key={value} type="button" className={`chip ${rotation === value ? "chip-active" : ""}`} onClick={() => setRotation(value)}>
              {value}°
            </button>
          ))}
        </div>
        <div className="mt-4 flex gap-2">
          <button type="button" className={`btn btn-secondary ${flipX ? "!border-brand !text-brand" : ""}`} onClick={() => setFlipX(!flipX)}>
            <Icon name="flip" size={15} />
            Flip horizontally
          </button>
          <button type="button" className={`btn btn-secondary ${flipY ? "!border-brand !text-brand" : ""}`} onClick={() => setFlipY(!flipY)}>
            Flip vertically
          </button>
        </div>
        <div className="mt-4">
          <Notice>
            Rotating by 90° or 270° swaps the width and height. The export keeps the full
            resolution.
          </Notice>
        </div>
        <ResultDownload blob={image ? blob : null} filename={`${image?.file.name.replace(/\.\w+$/, "") ?? "image"}-transformed.png`} />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- splitter */

export function ImageSplitter() {
  const { image, error, loading, add } = useLoadedImage();
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(3);
  const [busy, setBusy] = useState(false);
  const [tiles, setTiles] = useState<Blob[]>([]);
  const [zip, setZip] = useState<Blob | null>(null);

  useEffect(() => {
    if (!image) return;
    let cancelled = false;
    setBusy(true);
    (async () => {
      const width = Math.floor(image.bitmap.width / cols);
      const height = Math.floor(image.bitmap.height / rows);
      const next: Blob[] = [];
      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const tile = await renderCanvas(width, height, (context) => {
            context.drawImage(image.bitmap, col * width, row * height, width, height, 0, 0, width, height);
          }, "image/png");
          next.push(tile);
        }
      }
      if (cancelled) return;
      setTiles(next);
      const JSZip = (await import("jszip")).default;
      const archive = new JSZip();
      next.forEach((blob, index) => archive.file(`tile-${index + 1}.png`, blob));
      setZip(await archive.generateAsync({ type: "blob" }));
      setBusy(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [image, rows, cols]);

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
      <div className="panel p-5">
        <ImagePicker image={image} error={error} loading={loading} onFiles={add} label="Drop an image to split" />
        {tiles.length > 0 && (
          <div className="mt-4 grid grid-cols-3 gap-1.5">
            {tiles.slice(0, 18).map((tile, index) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={index} src={URL.createObjectURL(tile)} alt={`Tile ${index + 1}`} className="w-full rounded border border-line" />
            ))}
          </div>
        )}
      </div>
      <div className="panel p-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={`Rows — ${rows}`}>
            <input type="range" min={1} max={6} value={rows} onChange={(e) => setRows(Number(e.target.value))} className="w-full accent-[#087f5b]" />
          </Field>
          <Field label={`Columns — ${cols}`}>
            <input type="range" min={1} max={6} value={cols} onChange={(e) => setCols(Number(e.target.value))} className="w-full accent-[#087f5b]" />
          </Field>
        </div>
        <div className="mt-4">
          <Stat label="Tiles" value={`${rows * cols}`} sub="equal size, cropped to whole pixels" />
        </div>
        {busy && <p className="mt-3 text-[13px] text-ink-muted">Building tiles…</p>}
        <ResultDownload blob={zip} filename={`${image?.file.name.replace(/\.\w+$/, "") ?? "image"}-tiles.zip`} note={`${rows * cols} PNG files`} />
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- data URI */

export function ImageDataUri() {
  const { image, error, loading, add } = useLoadedImage();
  const [format, setFormat] = useState("image/png");
  const [uri, setUri] = useState("");
  const [size, setSize] = useState(0);

  useEffect(() => {
    if (!image) return;
    let cancelled = false;
    void renderCanvas(image.bitmap.width, image.bitmap.height, (context) => context.drawImage(image.bitmap, 0, 0), format, 0.9).then(
      (blob) => {
        if (cancelled) return;
        setSize(blob.size);
        const reader = new FileReader();
        reader.onload = () => setUri(String(reader.result));
        reader.readAsDataURL(blob);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [image, format]);

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
      <div className="panel p-5">
        <ImagePicker image={image} error={error} loading={loading} onFiles={add} label="Drop an image" />
      </div>
      <div className="panel p-5">
        <Field label="Encoding">
          <Segmented
            ariaLabel="Format"
            value={format}
            onChange={setFormat}
            options={[
              { value: "image/png", label: "PNG" },
              { value: "image/jpeg", label: "JPEG" },
              { value: "image/webp", label: "WebP" },
            ]}
          />
        </Field>
        <textarea className="textarea mt-4 h-40 text-[11.5px]" value={uri} readOnly placeholder="Load an image to generate a data URI." />
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <CopyButton value={uri} label="Copy data URI" />
          <span className="mono text-[12px] text-ink-muted">
            {uri ? `${(uri.length / 1024).toFixed(0)} KB of text · ${(size / 1024).toFixed(0)} KB binary` : ""}
          </span>
        </div>
        <p className="mt-3 text-[12.5px] leading-relaxed text-ink-muted">
          Data URIs inflate the file by about a third and are best for small icons. Above roughly
          10 KB, a normal image file is the faster choice.
        </p>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------- social sizes */

const socialPresets = [
  { label: "Instagram square", width: 1080, height: 1080 },
  { label: "Instagram portrait", width: 1080, height: 1350 },
  { label: "Instagram story", width: 1080, height: 1920 },
  { label: "X post", width: 1600, height: 900 },
  { label: "Open Graph", width: 1200, height: 630 },
  { label: "LinkedIn post", width: 1200, height: 627 },
  { label: "YouTube thumbnail", width: 1280, height: 720 },
  { label: "WhatsApp status", width: 1080, height: 1920 },
];

export function SocialImageResizer() {
  const { image, error, loading, add } = useLoadedImage();
  const [preset, setPreset] = useState(0);
  const [fit, setFit] = useState<"cover" | "contain">("cover");
  const [background, setBackground] = useState("#ffffff");
  const [blob, setBlob] = useState<Blob | null>(null);
  const target = socialPresets[preset];

  useEffect(() => {
    if (!image) return;
    const scale =
      fit === "cover"
        ? Math.max(target.width / image.bitmap.width, target.height / image.bitmap.height)
        : Math.min(target.width / image.bitmap.width, target.height / image.bitmap.height);
    const width = image.bitmap.width * scale;
    const height = image.bitmap.height * scale;
    void renderCanvas(target.width, target.height, (context) => {
      context.fillStyle = background;
      context.fillRect(0, 0, target.width, target.height);
      context.drawImage(image.bitmap, (target.width - width) / 2, (target.height - height) / 2, width, height);
    }, "image/jpeg", 0.92).then(setBlob);
  }, [image, target, fit, background]);

  const previews = useMemo(() => socialPresets.map((item) => item.label), []);

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
      <div className="panel p-5">
        <ImagePicker image={image} error={error} loading={loading} onFiles={add} label="Drop an image" />
        {blob && (
          <div className="mt-4 overflow-hidden rounded-[var(--radius-panel)] border border-line">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={URL.createObjectURL(blob)} alt="Preview at target size" className="w-full" />
          </div>
        )}
      </div>
      <div className="panel p-5">
        <Field label="Platform size">
          <select className="select" value={preset} onChange={(event) => setPreset(Number(event.target.value))}>
            {previews.map((label, index) => (
              <option key={label} value={index}>
                {label} — {socialPresets[index].width} × {socialPresets[index].height}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Fit" className="mt-3">
          <Segmented
            ariaLabel="Fit"
            value={fit}
            onChange={setFit}
            options={[
              { value: "cover", label: "Fill and crop" },
              { value: "contain", label: "Fit inside" },
            ]}
          />
        </Field>
        <Field label="Background" className="mt-3">
          <input type="color" className="input h-10 p-1" value={background} onChange={(e) => setBackground(e.target.value)} />
        </Field>
        {!image && (
          <div className="mt-4">
            <Notice>Add an image to export it at {target.width} × {target.height}.</Notice>
          </div>
        )}
        <ResultDownload blob={image ? blob : null} filename={`driflare-${target.width}x${target.height}.jpg`} note={target.label} />
      </div>
    </div>
  );
}
