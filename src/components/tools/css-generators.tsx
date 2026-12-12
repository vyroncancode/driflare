"use client";

import { useState } from "react";
import { CopyButton, Field, Notice } from "@/components/ui";

/* ------------------------------------------------------------- box shadow */

export function BoxShadowGenerator() {
  const [x, setX] = useState(0);
  const [y, setY] = useState(10);
  const [blur, setBlur] = useState(24);
  const [spread, setSpread] = useState(-12);
  const [colour, setColour] = useState("#090b0a");
  const [opacity, setOpacity] = useState(18);
  const [inset, setInset] = useState(false);

  const rgba = (() => {
    const hex = colour.replace("#", "");
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${(opacity / 100).toFixed(2)})`;
  })();

  const css = `box-shadow: ${inset ? "inset " : ""}${x}px ${y}px ${blur}px ${spread}px ${rgba};`;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <div className="grid gap-3">
          {[
            ["Horizontal offset", x, setX, -50, 50, "px"],
            ["Vertical offset", y, setY, -50, 50, "px"],
            ["Blur radius", blur, setBlur, 0, 100, "px"],
            ["Spread", spread, setSpread, -50, 50, "px"],
            ["Opacity", opacity, setOpacity, 0, 100, "%"],
          ].map(([label, value, setter, min, max, unit]) => (
            <label key={String(label)} className="block">
              <span className="flex justify-between text-[13px] text-ink-soft">
                {label as string}
                <span className="mono text-[12px] text-ink-muted">
                  {value as number}
                  {unit as string}
                </span>
              </span>
              <input
                type="range"
                min={min as number}
                max={max as number}
                value={value as number}
                onChange={(event) => (setter as (next: number) => void)(Number(event.target.value))}
                className="w-full accent-[#087f5b]"
              />
            </label>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-4">
          <label className="flex items-center gap-2 text-[13px]">
            Colour
            <input type="color" className="h-8 w-12 rounded border border-line" value={colour} onChange={(e) => setColour(e.target.value)} />
          </label>
          <label className="flex items-center gap-2 text-[13px]">
            <input type="checkbox" className="h-4 w-4 accent-[#087f5b]" checked={inset} onChange={(e) => setInset(e.target.checked)} />
            Inset
          </label>
        </div>
      </div>
      <div className="panel p-5">
        <div className="flex h-44 items-center justify-center rounded-[var(--radius-panel)] border border-line bg-surface-2">
          <div className="h-24 w-36 rounded-xl bg-surface" style={{ boxShadow: `${inset ? "inset " : ""}${x}px ${y}px ${blur}px ${spread}px ${rgba}` }} />
        </div>
        <pre className="mono mt-4 overflow-x-auto rounded-lg border border-line bg-surface-2 p-3 text-[12px]">{css}</pre>
        <div className="mt-3">
          <CopyButton value={css} label="Copy CSS" />
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- gradient */

export function GradientGenerator() {
  const [stops, setStops] = useState([
    { color: "#087f5b", position: 0 },
    { color: "#e9eeeb", position: 100 },
  ]);
  const [angle, setAngle] = useState(135);
  const [type, setType] = useState<"linear" | "radial">("linear");

  const list = stops.map((stop) => `${stop.color} ${stop.position}%`).join(", ");
  const css = `background: ${type === "linear" ? `linear-gradient(${angle}deg, ${list})` : `radial-gradient(circle, ${list})`};`;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <div className="flex flex-wrap gap-2">
          <button type="button" className={`chip ${type === "linear" ? "chip-active" : ""}`} onClick={() => setType("linear")}>
            Linear
          </button>
          <button type="button" className={`chip ${type === "radial" ? "chip-active" : ""}`} onClick={() => setType("radial")}>
            Radial
          </button>
        </div>
        {type === "linear" && (
          <Field label={`Angle — ${angle}°`} className="mt-4">
            <input type="range" min={0} max={360} value={angle} onChange={(event) => setAngle(Number(event.target.value))} className="w-full accent-[#087f5b]" />
          </Field>
        )}
        <div className="mt-4 grid gap-2">
          {stops.map((stop, index) => (
            <div key={index} className="flex items-center gap-2">
              <input
                type="color"
                className="h-9 w-12 rounded border border-line"
                value={stop.color}
                onChange={(event) => setStops(stops.map((item, i) => (i === index ? { ...item, color: event.target.value } : item)))}
              />
              <input
                type="range"
                min={0}
                max={100}
                value={stop.position}
                onChange={(event) => setStops(stops.map((item, i) => (i === index ? { ...item, position: Number(event.target.value) } : item)))}
                className="flex-1 accent-[#087f5b]"
              />
              <span className="mono w-10 text-[12px] text-ink-muted">{stop.position}%</span>
              <button
                type="button"
                className="btn btn-ghost btn-sm !px-1.5"
                aria-label="Remove stop"
                disabled={stops.length <= 2}
                onClick={() => setStops(stops.filter((_, i) => i !== index))}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm mt-3"
          onClick={() => setStops([...stops, { color: "#090b0a", position: 50 }])}
        >
          Add a colour stop
        </button>
      </div>
      <div className="panel p-5">
        <div className="h-40 rounded-[var(--radius-panel)] border border-line" style={{ background: type === "linear" ? `linear-gradient(${angle}deg, ${list})` : `radial-gradient(circle, ${list})` }} />
        <pre className="mono mt-4 overflow-x-auto rounded-lg border border-line bg-surface-2 p-3 text-[12px]">{css}</pre>
        <div className="mt-3">
          <CopyButton value={css} label="Copy CSS" />
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------- border radius */

export function RadiusGenerator() {
  const [tl, setTl] = useState(16);
  const [tr, setTr] = useState(16);
  const [br, setBr] = useState(16);
  const [bl, setBl] = useState(16);
  const [linked, setLinked] = useState(true);

  const apply = (value: number) => {
    if (linked) {
      setTl(value);
      setTr(value);
      setBr(value);
      setBl(value);
    }
  };

  const css = `border-radius: ${tl}px ${tr}px ${br}px ${bl}px;`;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <label className="flex items-center gap-2.5 text-[13.5px]">
          <input type="checkbox" className="h-4 w-4 accent-[#087f5b]" checked={linked} onChange={(event) => setLinked(event.target.checked)} />
          Link all corners
        </label>
        <div className="mt-4 grid gap-3">
          {[
            ["Top left", tl, setTl],
            ["Top right", tr, setTr],
            ["Bottom right", br, setBr],
            ["Bottom left", bl, setBl],
          ].map(([label, value, setter]) => (
            <label key={String(label)} className="block">
              <span className="flex justify-between text-[13px] text-ink-soft">
                {label as string}
                <span className="mono text-[12px] text-ink-muted">{value as number}px</span>
              </span>
              <input
                type="range"
                min={0}
                max={80}
                value={value as number}
                onChange={(event) => {
                  const next = Number(event.target.value);
                  if (linked) apply(next);
                  else (setter as (value: number) => void)(next);
                }}
                className="w-full accent-[#087f5b]"
              />
            </label>
          ))}
        </div>
      </div>
      <div className="panel p-5">
        <div className="flex h-48 items-center justify-center rounded-[var(--radius-panel)] border border-line bg-surface-2">
          <div className="h-28 w-40 bg-brand" style={{ borderRadius: `${tl}px ${tr}px ${br}px ${bl}px` }} />
        </div>
        <pre className="mono mt-4 overflow-x-auto rounded-lg border border-line bg-surface-2 p-3 text-[12px]">{css}</pre>
        <div className="mt-3">
          <CopyButton value={css} label="Copy CSS" />
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- meta tags */

export function MetaTagGenerator() {
  const [title, setTitle] = useState("Driflare — Useful tools. Real solutions.");
  const [description, setDescription] = useState("Practical online tools for documents, images, calculations and everyday work.");
  const [url, setUrl] = useState("https://driflare.com");
  const [image, setImage] = useState("https://driflare.com/og.png");
  const [keywords, setKeywords] = useState("online tools, pdf, image, calculators");

  const output = `<title>${title}</title>
<meta name="description" content="${description}" />
<meta name="keywords" content="${keywords}" />
<link rel="canonical" href="${url}" />
<meta property="og:type" content="website" />
<meta property="og:title" content="${title}" />
<meta property="og:description" content="${description}" />
<meta property="og:url" content="${url}" />
<meta property="og:image" content="${image}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${title}" />
<meta name="twitter:description" content="${description}" />
<meta name="twitter:image" content="${image}" />`;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Field label={`Page title — ${title.length}/60`}>
          <input className="input" value={title} onChange={(event) => setTitle(event.target.value)} />
        </Field>
        <Field label={`Description — ${description.length}/160`} className="mt-3">
          <textarea className="textarea h-20 font-sans text-[14px]" value={description} onChange={(event) => setDescription(event.target.value)} />
        </Field>
        <Field label="Canonical URL" className="mt-3">
          <input className="input mono" value={url} onChange={(event) => setUrl(event.target.value)} />
        </Field>
        <Field label="Social image URL" className="mt-3">
          <input className="input mono" value={image} onChange={(event) => setImage(event.target.value)} />
        </Field>
        <Field label="Keywords" className="mt-3" hint="Low impact for search engines, still used by some tools.">
          <input className="input" value={keywords} onChange={(event) => setKeywords(event.target.value)} />
        </Field>
      </div>
      <div className="panel p-5">
        {title.length > 60 || description.length > 160 ? (
          <div className="mb-3">
            <Notice tone="warn">Titles over 60 and descriptions over 160 characters are usually truncated in search results.</Notice>
          </div>
        ) : null}
        <pre className="mono max-h-80 overflow-auto rounded-lg border border-line bg-surface-2 p-3 text-[11.5px]">{output}</pre>
        <div className="mt-3">
          <CopyButton value={output} label="Copy meta tags" />
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- robots */

export function RobotsGenerator() {
  const [preset, setPreset] = useState<"open" | "noindex" | "custom">("open");
  const [disallow, setDisallow] = useState("/admin\n/api");
  const [sitemap, setSitemap] = useState("https://driflare.com/sitemap.xml");
  const [crawlDelay, setCrawlDelay] = useState("");

  const output =
    preset === "open"
      ? `User-agent: *\nAllow: /\n${disallow.trim() ? disallow.split("\n").map((path) => `Disallow: ${path.trim()}`).join("\n") : ""}\n\nSitemap: ${sitemap}`
      : preset === "noindex"
        ? `User-agent: *\nDisallow: /\n\n# This blocks every crawler. Use meta robots for single pages instead.`
        : `User-agent: *\nDisallow:\n${crawlDelay ? `Crawl-delay: ${crawlDelay}\n` : ""}\nSitemap: ${sitemap}`;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <div className="flex flex-wrap gap-2">
          {[
            ["open", "Public site"],
            ["custom", "Custom"],
            ["noindex", "Block everything"],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={`chip ${preset === value ? "chip-active" : ""}`}
              onClick={() => setPreset(value as typeof preset)}
            >
              {label}
            </button>
          ))}
        </div>
        <Field label="Disallowed paths" className="mt-4" hint="One path per line.">
          <textarea className="textarea h-24 text-[13px]" value={disallow} onChange={(event) => setDisallow(event.target.value)} />
        </Field>
        <Field label="Sitemap URL" className="mt-3">
          <input className="input mono" value={sitemap} onChange={(event) => setSitemap(event.target.value)} />
        </Field>
        <Field label="Crawl delay (seconds, optional)" className="mt-3">
          <input className="input mono" value={crawlDelay} onChange={(event) => setCrawlDelay(event.target.value)} />
        </Field>
      </div>
      <div className="panel p-5">
        <pre className="mono whitespace-pre-wrap rounded-lg border border-line bg-surface-2 p-3 text-[12.5px]">{output}</pre>
        <div className="mt-3 flex gap-2">
          <CopyButton value={output} label="Copy robots.txt" />
        </div>
        <p className="mt-3 text-[12.5px] text-ink-muted">
          Save this as robots.txt in your site root. Crawlers read it before requesting pages, but it
          is a request rather than a guarantee.
        </p>
      </div>
    </div>
  );
}
