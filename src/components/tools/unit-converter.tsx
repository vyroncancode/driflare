"use client";

import { useMemo, useState } from "react";
import { Field, Segmented } from "@/components/ui";

type Family =
  | "length"
  | "mass"
  | "volume"
  | "temperature"
  | "area"
  | "speed"
  | "data"
  | "time";

const families: Record<Exclude<Family, "temperature">, { name: string; units: [string, number][] }> = {
  length: {
    name: "Length",
    units: [
      ["Millimetre", 0.001],
      ["Centimetre", 0.01],
      ["Metre", 1],
      ["Kilometre", 1000],
      ["Inch", 0.0254],
      ["Foot", 0.3048],
      ["Yard", 0.9144],
      ["Mile", 1609.344],
      ["Nautical mile", 1852],
    ],
  },
  mass: {
    name: "Mass",
    units: [
      ["Milligram", 1e-6],
      ["Gram", 0.001],
      ["Kilogram", 1],
      ["Tonne", 1000],
      ["Ounce", 0.028349523125],
      ["Pound", 0.45359237],
      ["Stone", 6.35029318],
    ],
  },
  volume: {
    name: "Volume",
    units: [
      ["Millilitre", 0.001],
      ["Litre", 1],
      ["Cubic metre", 1000],
      ["Teaspoon (US)", 0.00492892],
      ["Tablespoon (US)", 0.0147868],
      ["Cup (US)", 0.2365882],
      ["Pint (US)", 0.4731765],
      ["Quart (US)", 0.946353],
      ["Gallon (US)", 3.785412],
      ["Gallon (UK)", 4.546092],
    ],
  },
  area: {
    name: "Area",
    units: [
      ["Square metre", 1],
      ["Square kilometre", 1e6],
      ["Hectare", 10000],
      ["Square foot", 0.09290304],
      ["Square yard", 0.83612736],
      ["Acre", 4046.8564224],
      ["Square mile", 2.589988110336e6],
    ],
  },
  speed: {
    name: "Speed",
    units: [
      ["Metres per second", 1],
      ["Kilometres per hour", 0.2777777778],
      ["Miles per hour", 0.44704],
      ["Knot", 0.5144444444],
      ["Feet per second", 0.3048],
    ],
  },
  data: {
    name: "Data size",
    units: [
      ["Bit", 1 / 8],
      ["Byte", 1],
      ["Kilobyte", 1000],
      ["Megabyte", 1e6],
      ["Gigabyte", 1e9],
      ["Terabyte", 1e12],
      ["Kibibyte", 1024],
      ["Mebibyte", 1048576],
      ["Gibibyte", 1073741824],
    ],
  },
  time: {
    name: "Time",
    units: [
      ["Millisecond", 0.001],
      ["Second", 1],
      ["Minute", 60],
      ["Hour", 3600],
      ["Day", 86400],
      ["Week", 604800],
      ["Month (30 days)", 2592000],
      ["Year (365 days)", 31536000],
    ],
  },
};

const temperatureUnits = ["Celsius", "Fahrenheit", "Kelvin"] as const;

function toCelsius(value: number, unit: string) {
  if (unit === "Fahrenheit") return ((value - 32) * 5) / 9;
  if (unit === "Kelvin") return value - 273.15;
  return value;
}

function fromCelsius(value: number, unit: string) {
  if (unit === "Fahrenheit") return (value * 9) / 5 + 32;
  if (unit === "Kelvin") return value + 273.15;
  return value;
}

function format(value: number) {
  if (!Number.isFinite(value)) return "—";
  if (value === 0) return "0";
  const abs = Math.abs(value);
  if (abs >= 1e9 || abs < 1e-6) return value.toExponential(6).replace(/e/, " × 10^");
  return new Intl.NumberFormat(undefined, { maximumSignificantDigits: 10 }).format(value);
}

export function UnitConverter() {
  const [family, setFamily] = useState<Family>("length");
  const [value, setValue] = useState("1");

  const isTemperature = family === "temperature";
  const units = isTemperature
    ? [...temperatureUnits]
    : families[family as Exclude<Family, "temperature">].units.map((unit) => unit[0]);

  const [from, setFrom] = useState(units[0]);
  const [to, setTo] = useState(units[1] ?? units[0]);

  const numeric = Number(value.replace(",", "."));
  const valid = value.trim() !== "" && Number.isFinite(numeric);

  const result = useMemo(() => {
    if (!valid) return NaN;
    if (isTemperature) return fromCelsius(toCelsius(numeric, from), to);
    const list = families[family as Exclude<Family, "temperature">].units;
    const fromFactor = list.find((unit) => unit[0] === from)?.[1];
    const toFactor = list.find((unit) => unit[0] === to)?.[1];
    if (fromFactor === undefined || toFactor === undefined) return NaN;
    return (numeric * fromFactor) / toFactor;
  }, [family, from, to, numeric, valid, isTemperature]);

  const table = useMemo(() => {
    if (!valid) return [];
    if (isTemperature) {
      return temperatureUnits.map(
        (unit) => [unit, fromCelsius(toCelsius(numeric, from), unit)] as [string, number],
      );
    }
    const list = families[family as Exclude<Family, "temperature">].units;
    const fromFactor = list.find((unit) => unit[0] === from)?.[1];
    if (fromFactor === undefined) return [];
    return list.map((unit) => [unit[0], (numeric * fromFactor) / unit[1]] as [string, number]);
  }, [family, from, numeric, valid, isTemperature]);

  return (
    <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
      <div className="panel p-5">
        <Segmented
          ariaLabel="Measurement family"
          value={family}
          onChange={(next) => {
            setFamily(next);
            const list =
              next === "temperature"
                ? [...temperatureUnits]
                : families[next as Exclude<Family, "temperature">].units.map((u) => u[0]);
            setFrom(list[0]);
            setTo(list[1] ?? list[0]);
          }}
          options={[
            { value: "length", label: "Length" },
            { value: "mass", label: "Mass" },
            { value: "volume", label: "Volume" },
            { value: "temperature", label: "Temperature" },
            { value: "area", label: "Area" },
            { value: "speed", label: "Speed" },
            { value: "data", label: "Data" },
            { value: "time", label: "Time" },
          ]}
        />

        <div className="mt-5 grid items-end gap-3 sm:grid-cols-[1fr_auto_1fr]">
          <div>
            <Field label="Value">
              <input
                className="input"
                inputMode="decimal"
                value={value}
                onChange={(event) => setValue(event.target.value)}
              />
            </Field>
            <Field label="From" className="mt-3">
              <select
                className="select"
                value={from}
                onChange={(event) => setFrom(event.target.value)}
              >
                {units.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm mb-1 mt-6 h-9 w-9 !px-0 sm:mt-7"
            aria-label="Swap units"
            onClick={() => {
              setFrom(to);
              setTo(from);
            }}
          >
            ⇄
          </button>

          <div>
            <Field label="Converted">
              <div className="input mono flex items-center bg-surface-2 text-[15px] font-medium">
                {valid ? format(result) : "—"}
              </div>
            </Field>
            <Field label="To" className="mt-3">
              <select className="select" value={to} onChange={(event) => setTo(event.target.value)}>
                {units.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </div>

        <p className="mt-4 text-[13px] text-ink-muted">
          {valid
            ? `${format(numeric)} ${from.toLowerCase()} = ${format(result)} ${to.toLowerCase()}`
            : "Enter a number to convert."}
        </p>
      </div>

      <div className="panel overflow-hidden">
        <h2 className="border-b border-line px-4 py-3 text-[13px] font-medium uppercase tracking-[0.06em] text-ink-muted">
          Reference table
        </h2>
        <ul className="max-h-[420px] overflow-y-auto">
          {table.map(([unit, converted]) => (
            <li
              key={unit}
              className="flex items-center justify-between border-b border-line px-4 py-2.5 text-[13.5px] last:border-0"
            >
              <span className="text-ink-soft">{unit}</span>
              <span className="mono">{format(converted)}</span>
            </li>
          ))}
          {table.length === 0 && (
            <li className="px-4 py-6 text-[13.5px] text-ink-muted">Nothing to show yet.</li>
          )}
        </ul>
      </div>
    </div>
  );
}
