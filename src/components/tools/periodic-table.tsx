"use client";

import { useMemo, useState } from "react";
import { Field, Notice, Stat } from "@/components/ui";
import { categoryColours, elementData } from "@/lib/elements";

export function PeriodicTable() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(elementData[7].number);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return elementData;
    return elementData.filter((element) =>
      `${element.number} ${element.symbol} ${element.name} ${element.category} ${element.use}`
        .toLowerCase()
        .includes(q),
    );
  }, [query]);

  const element = elementData.find((item) => item.number === selected) ?? elementData[0];
  const colour = categoryColours[element.category] ?? categoryColours.unknown;

  return (
    <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
      <div className="panel p-5">
        <Field label="Search by name, symbol, number or use">
          <input
            className="input"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="oxygen, Fe, 26, battery"
          />
        </Field>

        <div className="mt-4 grid max-h-[420px] grid-cols-6 gap-1 overflow-y-auto sm:grid-cols-9">
          {filtered.map((item) => {
            const itemColour = categoryColours[item.category] ?? categoryColours.unknown;
            const active = selected === item.number;
            return (
              <button
                key={item.number}
                type="button"
                onClick={() => setSelected(item.number)}
                title={`${item.name} · ${item.symbol}`}
                aria-label={`${item.name}, element ${item.number}`}
                className={`flex flex-col items-center rounded-md border px-0.5 py-1 transition ${itemColour.bg} ${itemColour.text} ${
                  active ? "border-brand ring-2 ring-brand/40" : "border-line hover:border-brand"
                }`}
              >
                <span className="mono text-[9.5px] opacity-70">{item.number}</span>
                <span className="text-[12.5px] font-semibold leading-tight">{item.symbol}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {Object.entries(categoryColours).slice(0, 8).map(([key, value]) => (
            <span key={key} className={`rounded-full px-2 py-0.5 text-[10.5px] ${value.bg} ${value.text}`}>
              {value.label}
            </span>
          ))}
        </div>
      </div>

      <div className="panel p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className={`inline-block rounded-full px-2 py-0.5 text-[11px] ${colour.bg} ${colour.text}`}>{colour.label}</p>
            <h2 className="heading mt-2 text-[26px] leading-none">{element.name}</h2>
            <p className="mono mt-1 text-[15px] text-ink-muted">
              {element.symbol} · atomic number {element.number}
            </p>
          </div>
          <div className={`flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl border border-line ${colour.bg} ${colour.text}`}>
            <span className="mono text-[10px]">{element.number}</span>
            <span className="text-[20px] font-semibold leading-tight">{element.symbol}</span>
            <span className="mono text-[9.5px]">{element.mass}</span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <Stat label="Protons" value={element.number} />
          <Stat label="Electrons" value={element.number} />
          <Stat label="Neutrons (common isotope)" value={element.neutrons} />
          <Stat label="Atomic mass" value={`${element.mass} u`} />
        </div>

        <div className="mt-4 rounded-lg border border-line bg-surface-2 px-3 py-2.5">
          <p className="text-[11.5px] uppercase tracking-[0.06em] text-ink-muted">Nucleus</p>
          <p className="mono mt-1 text-[13px]">
            {element.number} protons + {element.neutrons} neutrons = mass number {element.number + element.neutrons}
          </p>
          <p className="mono mt-1 text-[13px] text-ink-soft">Electron shells: {element.shells}</p>
        </div>

        <div className="mt-3 rounded-lg border border-line px-3 py-2.5">
          <p className="text-[11.5px] uppercase tracking-[0.06em] text-ink-muted">Colour in the table</p>
          <div className="mt-1.5 flex items-center gap-2">
            <span className={`h-5 w-9 rounded border border-line ${colour.bg}`} />
            <span className="text-[13px] text-ink-soft">{colour.label}</span>
          </div>
        </div>

        <div className="mt-3">
          <p className="text-[11.5px] uppercase tracking-[0.06em] text-ink-muted">What it is used for</p>
          <p className="mt-1 text-[13.5px] leading-relaxed text-ink-soft">{element.use}</p>
        </div>

        {element.category === "unknown" && (
          <div className="mt-3">
            <Notice tone="warn">
              Superheavy elements are made a few atoms at a time in laboratories, so practical uses do
              not exist yet.
            </Notice>
          </div>
        )}
      </div>
    </div>
  );
}
