"use client";

import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import { CopyButton, Field, Notice, Segmented } from "@/components/ui";

type Mode = "text" | "wifi" | "email" | "phone" | "sms";

function escapeWifi(value: string) {
  return value.replace(/([\\;,:"])/g, "\\$1");
}

export function QrGenerator() {
  const [mode, setMode] = useState<Mode>("text");
  const [text, setText] = useState("https://driflare.com");
  const [ssid, setSsid] = useState("");
  const [password, setPassword] = useState("");
  const [encryption, setEncryption] = useState("WPA");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [phone, setPhone] = useState("");
  const [smsBody, setSmsBody] = useState("");
  const [size, setSize] = useState(512);
  const [margin, setMargin] = useState(2);
  const [ecc, setEcc] = useState<"L" | "M" | "Q" | "H">("M");
  const [dark, setDark] = useState("#090b0a");
  const [light, setLight] = useState("#ffffff");
  const [error, setError] = useState<string | null>(null);
  const [svg, setSvg] = useState<string | null>(null);

  const payload = useMemo(() => {
    switch (mode) {
      case "wifi":
        return `WIFI:T:${encryption};S:${escapeWifi(ssid)};${
          encryption === "nopass" ? "" : `P:${escapeWifi(password)};`
        }${encryption === "WEP" ? "" : ""};`;
      case "email":
        return `mailto:${email}?subject=${encodeURIComponent(subject)}`;
      case "phone":
        return `tel:${phone}`;
      case "sms":
        return `SMSTO:${phone}:${smsBody}`;
      default:
        return text;
    }
  }, [mode, text, ssid, password, encryption, email, subject, phone, smsBody]);

  const canRender = payload.trim().length > 0 && payload.length < 2000;

  useEffect(() => {
    if (!canRender) {
      setError(null);
      setSvg(null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const options = {
          width: size,
          margin,
          errorCorrectionLevel: ecc,
          color: { dark, light },
        } as const;
        const dataUrl = await QRCode.toDataURL(payload, options);
        const svgText = await QRCode.toString(payload, {
          type: "svg",
          margin,
          errorCorrectionLevel: ecc,
          color: { dark, light },
        });
        if (cancelled) return;
        setError(null);
        setSvg(svgText);
        const canvas = document.querySelector(
          "canvas[data-qr]",
        ) as HTMLCanvasElement | null;
        if (canvas) {
          canvas.width = size;
          canvas.height = size;
          const image = new Image();
          image.onload = () => {
            const context = canvas.getContext("2d");
            if (context) context.drawImage(image, 0, 0, size, size);
          };
          image.src = dataUrl;
        }
      } catch (cause) {
        if (!cancelled) {
          setSvg(null);
          setError(
            cause instanceof Error
              ? cause.message
              : "This content is too long to encode in a QR code.",
          );
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [payload, size, margin, ecc, dark, light, canRender]);

  function downloadPng() {
    const canvas = document.querySelector("canvas[data-qr]") as HTMLCanvasElement | null;
    if (!canvas) return;
    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = "driflare-qr.png";
    link.click();
  }

  function downloadSvg() {
    if (!svg) return;
    const blob = new Blob([svg], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "driflare-qr.svg";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.15fr_1fr]">
      <div className="panel p-5">
        <Segmented
          ariaLabel="Content type"
          value={mode}
          onChange={setMode}
          options={[
            { value: "text", label: "Text or link" },
            { value: "wifi", label: "Wi-Fi" },
            { value: "email", label: "Email" },
            { value: "phone", label: "Phone" },
            { value: "sms", label: "SMS" },
          ]}
        />

        <div className="mt-5 grid gap-4">
          {mode === "text" && (
            <Field label="Text or URL to encode">
              <textarea
                className="textarea h-24"
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder="https://example.com"
              />
            </Field>
          )}

          {mode === "wifi" && (
            <>
              <Field label="Network name (SSID)">
                <input className="input" value={ssid} onChange={(e) => setSsid(e.target.value)} />
              </Field>
              <Field label="Password">
                <input
                  className="input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={encryption === "nopass"}
                />
              </Field>
              <Field label="Security">
                <select
                  className="select"
                  value={encryption}
                  onChange={(e) => setEncryption(e.target.value)}
                >
                  <option value="WPA">WPA / WPA2 / WPA3</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">Open network</option>
                </select>
              </Field>
            </>
          )}

          {mode === "email" && (
            <>
              <Field label="Email address">
                <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
              </Field>
              <Field label="Subject">
                <input
                  className="input"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </Field>
            </>
          )}

          {(mode === "phone" || mode === "sms") && (
            <Field label="Phone number" hint="Include the country code, for example +44 20 7946 0958">
              <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </Field>
          )}

          {mode === "sms" && (
            <Field label="Message">
              <textarea
                className="textarea h-20"
                value={smsBody}
                onChange={(e) => setSmsBody(e.target.value)}
              />
            </Field>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={`Size — ${size}px`}>
              <input
                type="range"
                className="w-full accent-[#087f5b]"
                min={128}
                max={1024}
                step={16}
                value={size}
                onChange={(event) => setSize(Number(event.target.value))}
              />
            </Field>
            <Field label={`Quiet margin — ${margin} modules`}>
              <input
                type="range"
                className="w-full accent-[#087f5b]"
                min={0}
                max={8}
                step={1}
                value={margin}
                onChange={(event) => setMargin(Number(event.target.value))}
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Error correction" hint="Higher level survives more damage">
              <select
                className="select"
                value={ecc}
                onChange={(event) => setEcc(event.target.value as "L" | "M" | "Q" | "H")}
              >
                <option value="L">L — 7%</option>
                <option value="M">M — 15%</option>
                <option value="Q">Q — 25%</option>
                <option value="H">H — 30%</option>
              </select>
            </Field>
            <Field label="Foreground">
              <input
                type="color"
                className="input h-10 p-1"
                value={dark}
                onChange={(event) => setDark(event.target.value)}
              />
            </Field>
            <Field label="Background">
              <input
                type="color"
                className="input h-10 p-1"
                value={light}
                onChange={(event) => setLight(event.target.value)}
              />
            </Field>
          </div>
        </div>
      </div>

      <div className="panel flex flex-col items-center justify-center gap-4 p-5">
        {error ? (
          <div className="w-full">
            <Notice tone="error" title="Could not build the code">
              {error}
            </Notice>
          </div>
        ) : canRender ? (
          <>
            <canvas
              data-qr
              width={size}
              height={size}
              className="max-w-full rounded-md border border-line"
              aria-label="QR code preview"
            />
            <p className="mono text-[12px] text-ink-muted">
              {payload.length} characters · {ecc} · {size}px
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <button type="button" className="btn btn-primary" onClick={downloadPng}>
                Download PNG
              </button>
              <button type="button" className="btn btn-secondary" onClick={downloadSvg}>
                Download SVG
              </button>
              <CopyButton value={payload} label="Copy content" />
            </div>
            <p className="max-w-xs text-center text-[12.5px] text-ink-muted">
              Print the PNG at 300dpi or larger for posters and packaging. Test a scan before
              printing a large run.
            </p>
          </>
        ) : (
          <p className="text-[13.5px] text-ink-muted">
            Fill in the field to see the QR code here.
          </p>
        )}
      </div>
    </div>
  );
}
