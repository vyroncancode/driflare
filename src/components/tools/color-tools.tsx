"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CopyButton, Field, Notice, Segmented } from "@/components/ui";

const namedColors: Record<string, string> = {
  black: "#000000", white: "#ffffff", red: "#ff0000", lime: "#00ff00", blue: "#0000ff",
  yellow: "#ffff00", cyan: "#00ffff", magenta: "#ff00ff", silver: "#c0c0c0", gray: "#808080",
  maroon: "#800000", olive: "#808000", green: "#008000", purple: "#800080", teal: "#008080",
  navy: "#000080", orange: "#ffa500", pink: "#ffc0cb", brown: "#a52a2a", beige: "#f5f5dc",
  gold: "#ffd700", indigo: "#4b0082", ivory: "#fffff0", khaki: "#f0e68c", lavender: "#e6e6fa",
  plum: "#dda0dd", salmon: "#fa8072", sienna: "#a0522d", tan: "#d2b48c", tomato: "#ff6347",
  turquoise: "#40e0d0", violet: "#ee82ee", wheat: "#f5deb3", crimson: "#dc143c",
  darkgreen: "#006400", emerald: "#50c878", mint: "#98ff98", slategray: "#708090",
  charcoal: "#36454f", obsidian: "#090b0a",
};

export type Rgb = { r: number; g: number; b: number };

export function hexToRgb(hex: string): Rgb | null {
  const clean = hex.replace("#", "").trim();
  const full = /^([0-9a-f]{3})$/i.test(clean)
    ? clean.split("").map((c) => c + c).join("")
    : clean;
  if (!/^[0-9a-f]{6}$/i.test(full)) return null;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

function toHex({ r, g, b }: Rgb) {
  const part = (value: number) =>
    Math.max(0, Math.min(255, Math.round(value))).toString(16).padStart(2, "0");
  return `#${part(r)}${part(g)}${part(b)}`;
}

export function rgbToHsl({ r, g, b }: Rgb) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;
  let hue = 0;
  if (delta) {
    if (max === rn) hue = ((gn - bn) / delta) % 6;
    else if (max === gn) hue = (bn - rn) / delta + 2;
    else hue = (rn - gn) / delta + 4;
  }
  hue = Math.round(hue * 60);
  if (hue < 0) hue += 360;
  const lightness = (max + min) / 2;
  const saturation = delta === 0 ? 0 : delta / (1 - Math.abs(2 * lightness - 1));
  return { h: hue, s: Math.round(saturation * 100), l: Math.round(lightness * 100) };
}

export function hslToRgb(h: number, s: number, l: number): Rgb {
  const sn = s / 100;
  const ln = l / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const hp = h / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  const [r1, g1, b1] =
    hp < 1 ? [c, x, 0] : hp < 2 ? [x, c, 0] : hp < 3 ? [0, c, x] : hp < 4 ? [0, x, c] : hp < 5 ? [x, 0, c] : [c, 0, x];
  const m = ln - c / 2;
  return { r: (r1 + m) * 255, g: (g1 + m) * 255, b: (b1 + m) * 255 };
}

export function relativeLuminance({ r, g, b }: Rgb) {
  const channel = (value: number) => {
    const v = value / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrastRatio(a: Rgb, b: Rgb) {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

function nearestName(rgb: Rgb) {
  let best = { name: "—", distance: Number.POSITIVE_INFINITY };
  for (const [name, hex] of Object.entries(namedColors)) {
    const target = hexToRgb(hex);
    if (!target) continue;
    const distance =
      (target.r - rgb.r) ** 2 + (target.g - rgb.g) ** 2 + (target.b - rgb.b) ** 2;
    if (distance < best.distance) best = { name, distance };
  }
  return best.name;
}

function Swatch({ hex, size = 40 }: { hex: string; size?: number }) {
  return (
    <span
      className="block rounded-md border border-line"
      style={{ background: hex, width: size, height: size }}
      title={hex}
    />
  );
}

/* ------------------------------------------------------------- colour picker */

export function ColorPicker() {
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [picked, setPicked] = useState<Rgb | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const draw = useCallback(
    (source: File) => {
      setError(null);
      const bitmapUrl = URL.createObjectURL(source);
      setUrl(bitmapUrl);
      const image = new Image();
      image.onload = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const scale = Math.min(1, 640 / image.width);
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        const context = canvas.getContext("2d");
        if (!context) return;
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
      };
      image.onerror = () => setError("Your browser could not decode this image");
      image.src = bitmapUrl;
    },
    [],
  );

  function sample(event: React.MouseEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.round(((event.clientX - rect.left) / rect.width) * canvas.width);
    const y = Math.round(((event.clientY - rect.top) / rect.height) * canvas.height);
    const context = canvas.getContext("2d");
    if (!context) return;
    const data = context.getImageData(x, y, 1, 1).data;
    setPicked({ r: data[0], g: data[1], b: data[2] });
  }

  const hex = picked ? toHex(picked) : null;
  const hsl = picked ? rgbToHsl(picked) : null;

  return (
    <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
      <div className="panel p-5">
        <input
          id="picker-file"
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) {
              setFile(file);
              draw(file);
            }
            event.target.value = "";
          }}
        />
        {!file ? (
          <button
            type="button"
            className="flex w-full flex-col items-center gap-2 rounded-[var(--radius-panel)] border border-dashed border-line-strong bg-surface-2 px-6 py-12"
            onClick={() => document.getElementById("picker-file")?.click()}
          >
            <span className="text-[14px] font-medium">Drop an image, or click to browse</span>
            <span className="text-[12.5px] text-ink-muted">
              Sampling happens locally; the image is not uploaded.
            </span>
          </button>
        ) : (
          <canvas
            ref={canvasRef}
            onClick={sample}
            className="mx-auto max-h-96 cursor-crosshair rounded-md border border-line"
          />
        )}
        {error && (
          <div className="mt-3">
            <Notice tone="error">{error}</Notice>
          </div>
        )}
        <p className="mt-3 text-[12.5px] text-ink-muted">Click anywhere on the image to sample a colour.</p>
      </div>

      <div className="panel p-5">
        {picked && hex ? (
          <>
            <Swatch hex={hex} size={72} />
            <p className="mono mt-3 text-[24px]">{hex.toUpperCase()}</p>
            <p className="mono mt-1 text-[13px] text-ink-muted">
              rgb({Math.round(picked.r)}, {Math.round(picked.g)}, {Math.round(picked.b)}) · hsl({hsl?.h},{" "}
              {hsl?.s}%, {hsl?.l}%)
            </p>
            <p className="mt-2 text-[13.5px] text-ink-soft">
              Closest CSS name: <span className="font-medium">{nearestName(picked)}</span>
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <CopyButton value={hex.toUpperCase()} label="Copy HEX" />
              <CopyButton
                value={`rgb(${Math.round(picked.r)}, ${Math.round(picked.g)}, ${Math.round(picked.b)})`}
                label="Copy RGB"
              />
              <CopyButton value={`hsl(${hsl?.h}, ${hsl?.s}%, ${hsl?.l}%)`} label="Copy HSL" />
            </div>
            <div className="mt-5 grid gap-2">
              {[0, 1, 2, 3].map((step) => {
                const dark = hslToRgb(
                  hsl?.h ?? 0,
                  hsl?.s ?? 0,
                  Math.max(8, (hsl?.l ?? 0) - (step + 1) * 12),
                );
                return (
                  <div key={step} className="flex items-center gap-3">
                    <Swatch hex={toHex(dark)} size={26} />
                    <span className="mono text-[12.5px] text-ink-muted">{toHex(dark)}</span>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <Notice>Load an image and click a pixel to read its colour.</Notice>
        )}
      </div>
    </div>
  );
}

/* --------------------------------------------------------- palette generator */

export function PaletteGenerator() {
  const [base, setBase] = useState("#087f5b");
  const [mode, setMode] = useState<"colour" | "image">("colour");
  const [imageColors, setImageColors] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const rgb = hexToRgb(base) ?? hexToRgb("#087f5b")!;
  const hsl = rgbToHsl(rgb);

  const sets = useMemo(() => {
    const shades = Array.from({ length: 5 }, (_, i) => hslToRgb(hsl.h, hsl.s, Math.round(90 - i * 20)));
    const tints = Array.from({ length: 5 }, (_, i) => hslToRgb(hsl.h, hsl.s, Math.round(10 + i * 18)));
    return [
      { name: "Shades", items: shades.map(toHex) },
      { name: "Tints", items: tints.map(toHex) },
      {
        name: "Complementary and triadic",
        items: [hsl.h, (hsl.h + 180) % 360, (hsl.h + 120) % 360, (hsl.h + 240) % 360].map((h) =>
          toHex(hslToRgb(h, hsl.s, hsl.l)),
        ),
      },
      {
        name: "Analogous",
        items: [-30, -15, 15, 30].map(
          (delta) => toHex(hslToRgb((hsl.h + delta + 360) % 360, hsl.s, hsl.l)),
        ),
      },
    ];
  }, [hsl.h, hsl.s, hsl.l]);

  function handleImage(file: File) {
    setError(null);
    const image = new Image();
    const objectUrl = URL.createObjectURL(file);
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 120;
      canvas.height = Math.max(1, Math.round((image.height / image.width) * 120));
      const context = canvas.getContext("2d");
      if (!context) return;
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
      const buckets = new Map<string, { count: number; r: number; g: number; b: number }>();
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const key = `${r >> 5}-${g >> 5}-${b >> 5}`;
        const entry = buckets.get(key) ?? { count: 0, r: 0, g: 0, b: 0 };
        entry.count += 1;
        entry.r += r;
        entry.g += g;
        entry.b += b;
        buckets.set(key, entry);
      }
      const top = [...buckets.values()]
        .sort((a, b) => b.count - a.count)
        .slice(0, 8)
        .map((entry) => toHex({ r: entry.r / entry.count, g: entry.g / entry.count, b: entry.b / entry.count }));
      setImageColors(top);
      URL.revokeObjectURL(objectUrl);
    };
    image.onerror = () => setError("Could not read this image");
    image.src = objectUrl;
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
      <div className="panel p-5">
        <Segmented
          ariaLabel="Source"
          value={mode}
          onChange={setMode}
          options={[
            { value: "colour", label: "From a colour" },
            { value: "image", label: "From an image" },
          ]}
        />
        {mode === "colour" ? (
          <>
            <Field label="Base colour" className="mt-5">
              <div className="flex gap-3">
                <input
                  type="color"
                  className="input h-10 w-16 p-1"
                  value={base}
                  onChange={(event) => setBase(event.target.value)}
                />
                <input
                  className="input mono"
                  value={base}
                  onChange={(event) => setBase(event.target.value)}
                />
              </div>
            </Field>
            <div className="mt-5 flex items-center gap-3">
              <Swatch hex={base} size={44} />
              <div>
                <p className="mono text-[14px]">{base.toUpperCase()}</p>
                <p className="mono text-[12px] text-ink-muted">
                  rgb({Math.round(rgb.r)}, {Math.round(rgb.g)}, {Math.round(rgb.b)}) · hsl({hsl.h},{" "}
                  {hsl.s}%, {hsl.l}%)
                </p>
              </div>
            </div>
            <div className="mt-5">
              <span className="label">Contrast</span>
              <p className="text-[13.5px] text-ink-soft">
                {contrastRatio(rgb, { r: 255, g: 255, b: 255 }).toFixed(2)}:1 on white ·{" "}
                {contrastRatio(rgb, { r: 0, g: 0, b: 0 }).toFixed(2)}:1 on black
              </p>
            </div>
          </>
        ) : (
          <div className="mt-5">
            <input
              id="palette-file"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) handleImage(file);
                event.target.value = "";
              }}
            />
            <button
              type="button"
              className="flex w-full flex-col items-center gap-2 rounded-[var(--radius-panel)] border border-dashed border-line-strong bg-surface-2 px-6 py-10"
              onClick={() => document.getElementById("palette-file")?.click()}
            >
              <span className="text-[14px] font-medium">Choose an image</span>
              <span className="text-[12.5px] text-ink-muted">The dominant colours are grouped locally.</span>
            </button>
            {error && (
              <div className="mt-3">
                <Notice tone="error">{error}</Notice>
              </div>
            )}
            {imageColors.length > 0 && (
              <ul className="mt-4 grid grid-cols-4 gap-2">
                {imageColors.map((hex) => (
                  <li key={hex} className="text-center">
                    <Swatch hex={hex} size={54} />
                    <p className="mono mt-1 text-[11px] text-ink-muted">{hex}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <div className="panel p-5">
        {sets.map((set) => (
          <div key={set.name} className="mb-5 last:mb-0">
            <h3 className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">{set.name}</h3>
            <div className="mt-2 grid grid-cols-5 gap-2">
              {set.items.map((hex) => (
                <button
                  key={`${set.name}-${hex}`}
                  type="button"
                  className="text-center"
                  onClick={() => navigator.clipboard.writeText(hex.toUpperCase()).catch(() => undefined)}
                >
                  <Swatch hex={hex} size={48} />
                  <p className="mono mt-1 text-[10.5px] text-ink-muted">{hex}</p>
                </button>
              ))}
            </div>
          </div>
        ))}
        <p className="mt-4 text-[12.5px] text-ink-muted">Click any swatch to copy its HEX value.</p>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------- colour converter */

export function ColorConverter() {
  const [value, setValue] = useState("#087f5b");
  const rgb = hexToRgb(value);
  const hsl = rgb ? rgbToHsl(rgb) : null;

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1.1fr]">
      <div className="panel p-5">
        <Field label="Colour" hint="Accepts HEX in 3 or 6 digit form, for example #087F5B.">
          <input className="input mono" value={value} onChange={(event) => setValue(event.target.value)} />
        </Field>
        {rgb && (
          <div className="mt-5 flex items-center gap-4">
            <Swatch hex={value} size={64} />
            <div className="grid gap-1 text-[13.5px]">
              <span>
                White text contrast:{" "}
                <span className="mono">{contrastRatio(rgb, { r: 255, g: 255, b: 255 }).toFixed(2)}:1</span>
              </span>
              <span>
                Black text contrast:{" "}
                <span className="mono">{contrastRatio(rgb, { r: 0, g: 0, b: 0 }).toFixed(2)}:1</span>
              </span>
              <span className="text-ink-muted">
                WCAG AA needs 4.5:1 for body text and 3:1 for large text.
              </span>
            </div>
          </div>
        )}
        {!rgb && (
          <div className="mt-5">
            <Notice tone="warn">Enter a valid HEX value to see the conversions.</Notice>
          </div>
        )}
      </div>

      <div className="panel p-5">
        {rgb && hsl ? (
          <>
            <ul className="divide-y divide-line border-y border-line text-[13.5px]">
              {[
                ["HEX", value.toUpperCase()],
                ["RGB", `rgb(${Math.round(rgb.r)}, ${Math.round(rgb.g)}, ${Math.round(rgb.b)})`],
                ["RGB values", `${Math.round(rgb.r)}, ${Math.round(rgb.g)}, ${Math.round(rgb.b)}`],
                ["HSL", `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`],
                ["Hue, saturation, lightness", `${hsl.h}°, ${hsl.s}%, ${hsl.l}%`],
                ["Closest CSS name", nearestName(rgb)],
              ].map(([label, output]) => (
                <li key={label} className="flex items-center gap-3 py-2.5">
                  <span className="w-40 shrink-0 text-ink-muted">{label}</span>
                  <span className="mono flex-1 break-all">{output}</span>
                  <CopyButton value={output} label="" />
                </li>
              ))}
            </ul>
          </>
        ) : (
          <Notice>Waiting for a valid colour.</Notice>
        )}
      </div>
    </div>
  );
}
