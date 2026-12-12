"use client";

import { useEffect, useMemo, useState } from "react";
import { CopyButton, Field, Notice } from "@/components/ui";
import { Icon } from "@/components/icons";

export const cityList: { city: string; zone: string }[] = [
  { city: "London", zone: "Europe/London" },
  { city: "Paris", zone: "Europe/Paris" },
  { city: "Berlin", zone: "Europe/Berlin" },
  { city: "Lagos", zone: "Africa/Lagos" },
  { city: "Cairo", zone: "Africa/Cairo" },
  { city: "Johannesburg", zone: "Africa/Johannesburg" },
  { city: "Nairobi", zone: "Africa/Nairobi" },
  { city: "Dubai", zone: "Asia/Dubai" },
  { city: "Karachi", zone: "Asia/Karachi" },
  { city: "Mumbai", zone: "Asia/Kolkata" },
  { city: "Bangkok", zone: "Asia/Bangkok" },
  { city: "Singapore", zone: "Asia/Singapore" },
  { city: "Hong Kong", zone: "Asia/Hong_Kong" },
  { city: "Shanghai", zone: "Asia/Shanghai" },
  { city: "Tokyo", zone: "Asia/Tokyo" },
  { city: "Seoul", zone: "Asia/Seoul" },
  { city: "Sydney", zone: "Australia/Sydney" },
  { city: "Auckland", zone: "Pacific/Auckland" },
  { city: "New York", zone: "America/New_York" },
  { city: "Toronto", zone: "America/Toronto" },
  { city: "Chicago", zone: "America/Chicago" },
  { city: "Mexico City", zone: "America/Mexico_City" },
  { city: "Denver", zone: "America/Denver" },
  { city: "Los Angeles", zone: "America/Los_Angeles" },
  { city: "Vancouver", zone: "America/Vancouver" },
  { city: "São Paulo", zone: "America/Sao_Paulo" },
  { city: "Buenos Aires", zone: "America/Argentina/Buenos_Aires" },
  { city: "Santiago", zone: "America/Santiago" },
  { city: "UTC", zone: "UTC" },
];

function offsetMinutes(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    timeZoneName: "longOffset",
  }).formatToParts(date);
  const name = parts.find((part) => part.type === "timeZoneName")?.value ?? "GMT+00:00";
  const match = /GMT([+-])(\d{1,2}):?(\d{2})?/.exec(name);
  if (!match) return 0;
  const sign = match[1] === "-" ? -1 : 1;
  return sign * (Number(match[2]) * 60 + Number(match[3] ?? "00"));
}

function formatOffset(minutes: number) {
  const sign = minutes < 0 ? "−" : "+";
  const abs = Math.abs(minutes);
  const hours = Math.floor(abs / 60);
  const mins = abs % 60;
  return `${sign}${hours}h${mins ? ` ${mins}m` : ""}`;
}

function timeIn(date: Date, timeZone: string, seconds = false) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    ...(seconds ? { second: "2-digit" as const } : {}),
    hourCycle: "h23",
  }).format(date);
}

function dateIn(date: Date, timeZone: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone,
    weekday: "short",
    day: "2-digit",
    month: "short",
  }).format(date);
}

export function TimeZoneCompare() {
  const now = new Date();
  const [zones, setZones] = useState<string[]>(["UTC", "America/New_York", "Europe/London", "Asia/Tokyo"]);
  const [day, setDay] = useState(
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`,
  );
  const [time, setTime] = useState("09:00");
  const localOffset = offsetMinutes(now, Intl.DateTimeFormat().resolvedOptions().timeZone);

  const instant = useMemo(() => {
    const [year, month, date] = day.split("-").map(Number);
    const [hour, minute] = time.split(":").map(Number);
    return new Date(year, (month ?? 1) - 1, date ?? 1, hour ?? 0, minute ?? 0);
  }, [day, time]);

  const rows = zones.map((zone) => {
    const offset = offsetMinutes(instant, zone);
    const meta = cityList.find((item) => item.zone === zone);
    return {
      zone,
      label: meta?.city ?? zone.split("/").pop()?.replace(/_/g, " ") ?? zone,
      offset,
      diff: offset - localOffset,
      time: timeIn(instant, zone),
      date: dateIn(instant, zone),
      inHours: (() => {
        const hour = Number(timeIn(instant, zone).slice(0, 2));
        return hour >= 9 && hour < 18;
      })(),
    };
  });

  return (
    <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
      <div className="panel p-5">
        <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <Field label="Date in your time zone">
            <input type="date" className="input" value={day} onChange={(e) => setDay(e.target.value)} />
          </Field>
          <Field label="Your local time">
            <input type="time" className="input" value={time} onChange={(e) => setTime(e.target.value)} />
          </Field>
          <button
            type="button"
            className="btn btn-secondary mb-0.5"
            onClick={() => {
              const current = new Date();
              setTime(
                `${String(current.getHours()).padStart(2, "0")}:${String(current.getMinutes()).padStart(2, "0")}`,
              );
              setDay(
                `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, "0")}-${String(
                  current.getDate(),
                ).padStart(2, "0")}`,
              );
            }}
          >
            Use now
          </button>
        </div>

        <div className="mt-5">
          <Field label={`Step through the day — ${time}`}>
            <input
              type="range"
              min={0}
              max={1439}
              step={15}
              value={Number(time.split(":")[0]) * 60 + Number(time.split(":")[1] ?? 0)}
              onChange={(event) => {
                const total = Number(event.target.value);
                setTime(
                  `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`,
                );
              }}
              className="w-full accent-[#087f5b]"
            />
          </Field>
        </div>

        <div className="mt-5 overflow-hidden rounded-[var(--radius-panel)] border border-line">
          <table className="w-full text-[13.5px]">
            <thead>
              <tr className="bg-surface-2 text-left text-[12px] uppercase tracking-[0.06em] text-ink-muted">
                <th className="px-3 py-2 font-medium">City</th>
                <th className="px-3 py-2 font-medium">Local time</th>
                <th className="px-3 py-2 font-medium">Difference</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.zone} className="border-t border-line">
                  <td className="px-3 py-2.5">
                    <span className="font-medium">{row.label}</span>
                    {row.inHours && (
                      <span className="mono ml-2 rounded border border-brand/40 bg-brand-tint px-1.5 py-0.5 text-[10.5px] text-brand">
                        office hours
                      </span>
                    )}
                    <span className="block text-[12px] text-ink-muted">{row.date}</span>
                  </td>
                  <td className="mono px-3 py-2.5">{row.time}</td>
                  <td className="mono px-3 py-2.5 text-ink-soft">{formatOffset(row.diff)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel p-5">
        <h2 className="text-[13px] font-medium uppercase tracking-[0.06em] text-ink-muted">
          Cities in this comparison
        </h2>
        <ul className="mt-3 grid gap-1.5">
          {rows.map((row) => (
            <li key={row.zone} className="flex items-center gap-2 text-[13.5px]">
              <span className="flex-1">{row.label}</span>
              <button
                type="button"
                className="btn btn-ghost btn-sm !px-1.5"
                aria-label={`Remove ${row.label}`}
                onClick={() => setZones(zones.filter((zone) => zone !== row.zone))}
              >
                <Icon name="close" size={14} />
              </button>
            </li>
          ))}
          {rows.length === 0 && <li className="text-[13.5px] text-ink-muted">Add a city below.</li>}
        </ul>

        <Field label="Add a city" className="mt-5">
          <select
            className="select"
            value=""
            onChange={(event) => {
              if (!event.target.value) return;
              setZones((current) =>
                current.includes(event.target.value) ? current : [...current, event.target.value],
              );
            }}
          >
            <option value="">Select a city…</option>
            {cityList
              .filter((item) => !zones.includes(item.zone))
              .map((item) => (
                <option key={item.zone} value={item.zone}>
                  {item.city}
                </option>
              ))}
          </select>
        </Field>

        <div className="mt-5">
          <Notice tone="info">
            Daylight saving time is applied automatically for each city using your device&apos;s
            time zone database.
          </Notice>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <CopyButton
            value={rows.map((row) => `${row.label}: ${row.time}`).join("\n")}
            label="Copy comparison"
          />
        </div>
      </div>
    </div>
  );
}

export function WorldClock() {
  const [now, setNow] = useState(() => new Date());
  const [zones, setZones] = useState<string[]>([
    "Europe/London",
    "America/New_York",
    "Asia/Tokyo",
    "Asia/Kolkata",
  ]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const localOffset = offsetMinutes(now, Intl.DateTimeFormat().resolvedOptions().timeZone);

  return (
    <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
      <div className="panel p-5">
        <div className="mb-4 flex items-baseline justify-between">
          <div>
            <p className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Your device time</p>
            <p className="mono text-[26px]">
              {timeIn(now, Intl.DateTimeFormat().resolvedOptions().timeZone, true)}
            </p>
            <p className="text-[13px] text-ink-muted">{dateIn(now, Intl.DateTimeFormat().resolvedOptions().timeZone)}</p>
          </div>
          <p className="mono text-[12.5px] text-ink-muted">UTC {formatOffset(localOffset)}</p>
        </div>

        <ul className="divide-y divide-line border-y border-line">
          {zones.map((zone) => {
            const offset = offsetMinutes(now, zone);
            const meta = cityList.find((item) => item.zone === zone);
            const diffDays =
              dateIn(now, zone).slice(0, 3) !==
              dateIn(now, Intl.DateTimeFormat().resolvedOptions().timeZone).slice(0, 3);
            return (
              <li key={zone} className="flex items-center gap-3 py-3">
                <span className="flex-1">
                  <span className="block text-[14.5px] font-medium">
                    {meta?.city ?? zone.split("/").pop()?.replace(/_/g, " ")}
                  </span>
                  <span className="text-[12.5px] text-ink-muted">
                    UTC {formatOffset(offset)}
                    {diffDays && " · different day"}
                  </span>
                </span>
                <span className="mono text-[19px]">{timeIn(now, zone, true)}</span>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm !px-1.5"
                  aria-label="Remove city"
                  onClick={() => setZones(zones.filter((item) => item !== zone))}
                >
                  <Icon name="close" size={14} />
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="panel p-5">
        <Field label="Add a city">
          <select
            className="select"
            value=""
            onChange={(event) => {
              if (!event.target.value) return;
              setZones((current) =>
                current.includes(event.target.value) ? current : [...current, event.target.value],
              );
            }}
          >
            <option value="">Select a city…</option>
            {cityList
              .filter((item) => !zones.includes(item.zone))
              .map((item) => (
                <option key={item.zone} value={item.zone}>
                  {item.city}
                </option>
              ))}
          </select>
        </Field>
        <p className="mt-4 text-[13px] leading-relaxed text-ink-muted">
          The clock keeps updating while this page is open. Cities you add stay for the session so
          you can keep the list short.
        </p>
      </div>
    </div>
  );
}
