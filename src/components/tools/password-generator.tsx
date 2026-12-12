"use client";

import { useCallback, useEffect, useState } from "react";
import { CopyButton, Field, Notice, Segmented } from "@/components/ui";
import { Icon } from "@/components/icons";

const words = [
  "anchor","amber","atlas","basin","beacon","birch","bolt","bramble","breeze","bridge","canyon","cedar",
  "chisel","cliff","clover","cobalt","comet","copper","coral","cove","crater","creek","dawn","delta",
  "dock","drift","ember","fable","falcon","fern","flint","forest","forge","frost","gale","garnet",
  "glade","granite","grove","harbour","hazel","heather","hill","hollow","indigo","island","ivory","jasper",
  "jetty","juniper","lagoon","lantern","larch","latch","ledge","lilac","linen","lagoon","lumen","magnet",
  "maple","marble","marsh","meadow","mesa","mica","mint","mosaic","moss","nectar","nimbus","north",
  "oasis","obsidian","ocean","onyx","opal","orchard","otter","paddle","pebble","pine","plateau","prairie",
  "quarry","quartz","quill","radish","ravine","reef","ridge","river","rooftop","salt","sandal","sapling",
  "scarf","shadow","shore","slate","spruce","summit","tandem","thicket","thistle","tide","timber","topaz",
  "trail","tundra","valley","velvet","vertex","vessel","willow","window","winter","zenith","zephyr",
];

const sets = {
  lower: "abcdefghijklmnopqrstuvwxyz",
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  digits: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.?/",
};

function randomIndex(max: number) {
  const array = new Uint32Array(1);
  const limit = Math.floor(0xffffffff / max) * max;
  let value = 0;
  do {
    crypto.getRandomValues(array);
    value = array[0];
  } while (value >= limit);
  return value % max;
}

function shuffle(list: string[]) {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = randomIndex(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function PasswordGenerator() {
  const [mode, setMode] = useState<"password" | "passphrase">("password");
  const [length, setLength] = useState(18);
  const [useLower, setUseLower] = useState(true);
  const [useUpper, setUseUpper] = useState(true);
  const [useDigits, setUseDigits] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [avoidAmbiguous, setAvoidAmbiguous] = useState(false);
  const [wordCount, setWordCount] = useState(4);
  const [separator, setSeparator] = useState("-");
  const [capitalize, setCapitalize] = useState(true);
  const [number, setNumber] = useState(true);
  const [value, setValue] = useState("");

  const alphabet = Object.entries(sets)
    .filter(([key]) => {
      if (key === "lower") return useLower;
      if (key === "upper") return useUpper;
      if (key === "digits") return useDigits;
      return useSymbols;
    })
    .map(([, chars]) => (avoidAmbiguous ? chars.replace(/[O0oIl1|]/g, "") : chars))
    .join("");

  const entropy = mode === "password"
    ? length * Math.log2(Math.max(alphabet.length, 1))
    : wordCount * Math.log2(words.length) + (number ? Math.log2(90) : 0);

  const generate = useCallback(() => {
    if (mode === "password") {
      if (!alphabet) {
        setValue("");
        return;
      }
      const characters = Array.from({ length }, () => alphabet[randomIndex(alphabet.length)]);
      setValue(characters.join(""));
      return;
    }
    const picked = Array.from({ length: wordCount }, () => words[randomIndex(words.length)]);
    if (capitalize) {
      for (let i = 0; i < picked.length; i += 1) {
        picked[i] = picked[i][0].toUpperCase() + picked[i].slice(1);
      }
    }
    if (number) picked[randomIndex(picked.length)] += String(randomIndex(90) + 10);
    setValue(picked.join(separator));
  }, [mode, alphabet, length, wordCount, capitalize, number, separator]);

  useEffect(() => {
    generate();
  }, [generate]);

  const strength =
    entropy < 45
      ? { label: "Weak", tone: "error" as const }
      : entropy < 70
        ? { label: "Reasonable", tone: "warn" as const }
        : { label: "Strong", tone: "success" as const };

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
      <div className="panel p-5">
        <Segmented
          ariaLabel="Mode"
          value={mode}
          onChange={setMode}
          options={[
            { value: "password", label: "Random password" },
            { value: "passphrase", label: "Passphrase" },
          ]}
        />

        {mode === "password" ? (
          <div className="mt-5 grid gap-4">
            <Field label={`Length — ${length} characters`}>
              <input
                type="range"
                min={8}
                max={64}
                value={length}
                onChange={(event) => setLength(Number(event.target.value))}
                className="w-full accent-[#087f5b]"
              />
            </Field>
            <div className="grid gap-2 sm:grid-cols-2">
              {[
                ["Lowercase letters", useLower, setUseLower],
                ["Uppercase letters", useUpper, setUseUpper],
                ["Numbers", useDigits, setUseDigits],
                ["Symbols", useSymbols, setUseSymbols],
              ].map(([label, checked, setter]) => (
                <label key={String(label)} className="flex items-center gap-2.5 text-[13.5px]">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-[#087f5b]"
                    checked={checked as boolean}
                    onChange={(event) =>
                      (setter as (next: boolean) => void)(event.target.checked)
                    }
                  />
                  {label as string}
                </label>
              ))}
            </div>
            <label className="flex items-center gap-2.5 text-[13.5px]">
              <input
                type="checkbox"
                className="h-4 w-4 accent-[#087f5b]"
                checked={avoidAmbiguous}
                onChange={(event) => setAvoidAmbiguous(event.target.checked)}
              />
              Avoid look-alike characters (O, 0, l, 1)
            </label>
          </div>
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label={`Words — ${wordCount}`}>
              <input
                type="range"
                min={3}
                max={8}
                value={wordCount}
                onChange={(event) => setWordCount(Number(event.target.value))}
                className="w-full accent-[#087f5b]"
              />
            </Field>
            <Field label="Separator">
              <select
                className="select"
                value={separator}
                onChange={(event) => setSeparator(event.target.value)}
              >
                <option value="-">Hyphen</option>
                <option value=".">Full stop</option>
                <option value="_">Underscore</option>
                <option value=" ">Space</option>
              </select>
            </Field>
            <label className="flex items-center gap-2.5 text-[13.5px]">
              <input
                type="checkbox"
                className="h-4 w-4 accent-[#087f5b]"
                checked={capitalize}
                onChange={(event) => setCapitalize(event.target.checked)}
              />
              Capitalise each word
            </label>
            <label className="flex items-center gap-2.5 text-[13.5px]">
              <input
                type="checkbox"
                className="h-4 w-4 accent-[#087f5b]"
                checked={number}
                onChange={(event) => setNumber(event.target.checked)}
              />
              Add a number
            </label>
          </div>
        )}

        <button type="button" className="btn btn-primary mt-5" onClick={generate}>
          <Icon name="refresh" size={15} />
          Generate again
        </button>
      </div>

      <div className="panel flex flex-col justify-center gap-4 p-5">
        {value ? (
          <>
            <p className="mono break-all text-[19px] leading-relaxed">{value}</p>
            <div className="flex flex-wrap items-center gap-3">
              <CopyButton value={value} label="Copy password" />
              <span className="mono text-[12.5px] text-ink-muted">
                {entropy.toFixed(0)} bits of entropy
              </span>
            </div>
            <Notice tone={strength.tone}>
              <span className="font-medium">{strength.label}.</span>{" "}
              {entropy < 70
                ? "Longer passwords or more character types increase the work an attacker needs to do."
                : "This is a strong password for a modern attacker. Store it in a password manager."}
            </Notice>
            <p className="text-[12.5px] leading-relaxed text-ink-muted">
              Generated with <span className="mono">crypto.getRandomValues</span> on your device.
              Driflare never sees the result.
            </p>
          </>
        ) : (
          <p className="text-[13.5px] text-ink-muted">
            Select at least one character set to generate a password.
          </p>
        )}
      </div>
    </div>
  );
}
