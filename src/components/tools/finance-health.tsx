"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CopyButton, Field, Notice, Segmented, Stat } from "@/components/ui";

const money = (value: number) =>
  new Intl.NumberFormat(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(
    Number.isFinite(value) ? value : 0,
  );
const num = (value: string) => Number(value.replace(/[^0-9.-]/g, ""));

/* --------------------------------------------------------- compound interest */

export function CompoundInterest() {
  const [initial, setInitial] = useState("1000");
  const [monthly, setMonthly] = useState("150");
  const [rate, setRate] = useState("6");
  const [years, setYears] = useState("10");
  const [compounds, setCompounds] = useState("12");

  const schedule = useMemo(() => {
    const principal = num(initial);
    const contribution = num(monthly);
    const annual = num(rate) / 100;
    const periods = Math.max(1, Math.round(num(compounds)));
    const totalYears = Math.max(1, Math.round(num(years)));
    let balance = principal;
    let contributed = principal;
    const rows: { year: number; balance: number; contributed: number; interest: number }[] = [];
    const periodRate = annual / periods;
    for (let year = 1; year <= totalYears; year += 1) {
      for (let period = 0; period < periods; period += 1) {
        balance = balance * (1 + periodRate) + (contribution * 12) / periods;
        contributed += (contribution * 12) / periods;
      }
      rows.push({ year, balance, contributed, interest: balance - contributed });
    }
    return rows;
  }, [initial, monthly, rate, years, compounds]);

  const final = schedule[schedule.length - 1];

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
      <div className="panel p-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Starting amount">
            <input className="input mono" value={initial} onChange={(event) => setInitial(event.target.value)} inputMode="decimal" />
          </Field>
          <Field label="Monthly contribution">
            <input className="input mono" value={monthly} onChange={(event) => setMonthly(event.target.value)} inputMode="decimal" />
          </Field>
          <Field label="Annual rate %">
            <input className="input mono" value={rate} onChange={(event) => setRate(event.target.value)} inputMode="decimal" />
          </Field>
          <Field label="Years">
            <input className="input mono" value={years} onChange={(event) => setYears(event.target.value)} inputMode="numeric" />
          </Field>
          <Field label="Compounds per year">
            <select className="select" value={compounds} onChange={(event) => setCompounds(event.target.value)}>
              <option value="1">Yearly</option>
              <option value="4">Quarterly</option>
              <option value="12">Monthly</option>
              <option value="365">Daily</option>
            </select>
          </Field>
        </div>
        <p className="mt-3 text-[12.5px] text-ink-muted">
          Contributions are added evenly across the year. Tax and fees are not included.
        </p>
      </div>
      <div className="panel p-5">
        <div className="grid grid-cols-2 gap-3">
          <Stat label="Final balance" value={money(final?.balance ?? 0)} />
          <Stat label="You contributed" value={money(final?.contributed ?? 0)} />
          <Stat label="Interest earned" value={money(final?.interest ?? 0)} />
          <Stat label="Growth" value={final?.contributed ? `${Math.round((final.interest / final.contributed) * 100)}%` : "0%"} />
        </div>
        <div className="mt-4 max-h-56 overflow-y-auto rounded-[var(--radius-panel)] border border-line">
          <table className="mono w-full text-[12px]">
            <thead className="bg-surface-2 text-left text-[11px] uppercase tracking-[0.04em] text-ink-muted">
              <tr>
                <th className="px-2 py-1.5">Year</th>
                <th className="px-2 py-1.5">Balance</th>
                <th className="px-2 py-1.5">Interest</th>
              </tr>
            </thead>
            <tbody>
              {schedule.map((row) => (
                <tr key={row.year} className="border-t border-line">
                  <td className="px-2 py-1">{row.year}</td>
                  <td className="px-2 py-1">{money(row.balance)}</td>
                  <td className="px-2 py-1">{money(row.interest)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- savings goal */

export function SavingsGoal() {
  const [goal, setGoal] = useState("12000");
  const [saved, setSaved] = useState("3000");
  const [monthly, setMonthly] = useState("500");
  const [mode, setMode] = useState<"time" | "amount">("time");

  const remaining = Math.max(0, num(goal) - num(saved));
  const months = num(monthly) > 0 ? remaining / num(monthly) : Infinity;
  const requiredMonthly = num(monthly) > 0 ? num(monthly) : remaining / 12;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Goal amount">
            <input className="input mono" value={goal} onChange={(event) => setGoal(event.target.value)} inputMode="decimal" />
          </Field>
          <Field label="Already saved">
            <input className="input mono" value={saved} onChange={(event) => setSaved(event.target.value)} inputMode="decimal" />
          </Field>
          <Field label="Saved per month">
            <input className="input mono" value={monthly} onChange={(event) => setMonthly(event.target.value)} inputMode="decimal" />
          </Field>
        </div>
        <Field label="Show me" className="mt-3">
          <Segmented
            ariaLabel="Mode"
            value={mode}
            onChange={setMode}
            options={[
              { value: "time", label: "How long it takes" },
              { value: "amount", label: "Monthly amount for 12 months" },
            ]}
          />
        </Field>
      </div>
      <div className="panel flex flex-col justify-center gap-3 p-5">
        {mode === "time" ? (
          <>
            <Stat label="Still to save" value={money(remaining)} />
            <Stat
              label="Time to reach the goal"
              value={Number.isFinite(months) ? `${Math.ceil(months)} months` : "Add a monthly amount"}
              sub={Number.isFinite(months) ? `about ${(months / 12).toFixed(1)} years` : undefined}
            />
          </>
        ) : (
          <>
            <Stat label="Monthly amount needed" value={money(requiredMonthly)} sub="to finish within a year" />
            <Stat label="Still to save" value={money(remaining)} />
          </>
        )}
        <Notice>Keep the monthly amount realistic. A smaller amount you keep beats a large one you drop.</Notice>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ salary */

export function SalaryCalculator() {
  const [amount, setAmount] = useState("30");
  const [period, setPeriod] = useState<"hour" | "day" | "week" | "month" | "year">("hour");
  const [hours, setHours] = useState("40");
  const resultRef = useRef<HTMLDivElement>(null);
  const previousPeriod = useRef(period);

  const yearly = useMemo(() => {
    const value = num(amount);
    const weeklyHours = Math.max(1, num(hours));
    if (period === "hour") return value * weeklyHours * 52;
    if (period === "day") return value * 5 * 52;
    if (period === "week") return value * 52;
    if (period === "month") return value * 12;
    return value;
  }, [amount, period, hours]);

  useEffect(() => {
    if (previousPeriod.current === period) return;
    previousPeriod.current = period;
    if (!window.matchMedia("(max-width: 1023px)").matches) return;
    const result = resultRef.current;
    if (!result) return;
    const bounds = result.getBoundingClientRect();
    const stickyHeader = document.querySelector("header")?.getBoundingClientRect().height ?? 0;
    if (bounds.top >= stickyHeader && bounds.bottom <= window.innerHeight) return;
    result.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start",
    });
  }, [period]);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Field label="Pay amount">
          <input className="input mono" value={amount} onChange={(event) => setAmount(event.target.value)} inputMode="decimal" />
        </Field>
        <Field label="Paid per" className="mt-3">
          <Segmented
            ariaLabel="Period"
            value={period}
            onChange={setPeriod}
            options={[
              { value: "hour", label: "Hour" },
              { value: "week", label: "Week" },
              { value: "month", label: "Month" },
              { value: "year", label: "Year" },
            ]}
          />
        </Field>
        <Field label="Hours per week" className="mt-3">
          <input className="input mono" value={hours} onChange={(event) => setHours(event.target.value)} inputMode="numeric" />
        </Field>
      </div>
      <div ref={resultRef} className="panel scroll-mt-24 p-5">
        <div className="grid grid-cols-2 gap-3">
          <Stat label="Yearly" value={money(yearly)} />
          <Stat label="Monthly" value={money(yearly / 12)} />
          <Stat label="Weekly" value={money(yearly / 52)} />
          <Stat label="Hourly" value={money(yearly / 52 / Math.max(1, num(hours)))} />
        </div>
        <p className="mt-3 text-[12.5px] text-ink-muted">
          Gross pay before tax. Holiday, overtime and unpaid breaks are not included.
        </p>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- inflation */

export function InflationCalculator() {
  const [amount, setAmount] = useState("1000");
  const [rate, setRate] = useState("3");
  const [years, setYears] = useState("10");
  const [direction, setDirection] = useState<"forward" | "backward">("forward");

  const factor = Math.pow(1 + num(rate) / 100, direction === "forward" ? num(years) : -num(years));
  const result = num(amount) * factor;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Field label="Amount">
          <input className="input mono" value={amount} onChange={(event) => setAmount(event.target.value)} inputMode="decimal" />
        </Field>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <Field label="Annual inflation %">
            <input className="input mono" value={rate} onChange={(event) => setRate(event.target.value)} inputMode="decimal" />
          </Field>
          <Field label="Years">
            <input className="input mono" value={years} onChange={(event) => setYears(event.target.value)} inputMode="numeric" />
          </Field>
        </div>
        <Field label="Direction" className="mt-3">
          <Segmented
            ariaLabel="Direction"
            value={direction}
            onChange={setDirection}
            options={[
              { value: "forward", label: "Future value" },
              { value: "backward", label: "Past value" },
            ]}
          />
        </Field>
      </div>
      <div className="panel flex flex-col justify-center gap-3 p-5">
        <Stat
          label={direction === "forward" ? "Equivalent in the future" : "Equivalent in the past"}
          value={money(result)}
        />
        <Stat label="Change" value={money(result - num(amount))} />
        <Notice>
          A constant rate is an assumption, not a forecast. Real inflation varies year to year.
        </Notice>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ water intake */

export function WaterIntake() {
  const [weight, setWeight] = useState("70");
  const [minutes, setMinutes] = useState("30");
  const [metric, setMetric] = useState(true);

  const kg = metric ? num(weight) : num(weight) * 0.45359237;
  const base = kg * 0.033;
  const exercise = (num(minutes) / 30) * 0.35;
  const total = base + exercise;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Segmented
          ariaLabel="Units"
          value={metric ? "metric" : "imperial"}
          onChange={(value) => setMetric(value === "metric")}
          options={[
            { value: "metric", label: "Metric" },
            { value: "imperial", label: "Imperial" },
          ]}
        />
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Field label={metric ? "Weight (kg)" : "Weight (lb)"}>
            <input className="input mono" value={weight} onChange={(event) => setWeight(event.target.value)} inputMode="decimal" />
          </Field>
          <Field label="Exercise per day (minutes)">
            <input className="input mono" value={minutes} onChange={(event) => setMinutes(event.target.value)} inputMode="numeric" />
          </Field>
        </div>
        <p className="mt-3 text-[12.5px] leading-relaxed text-ink-muted">
          A common estimate is 33 ml per kilogram of body weight, plus a little for exercise. Needs
          vary with climate, diet and health conditions.
        </p>
      </div>
      <div className="panel flex flex-col justify-center gap-3 p-5">
        <Stat label="Daily target" value={`${total.toFixed(2)} litres`} sub={`about ${Math.round(total * 4)} glasses of 250 ml`} />
        <Stat label="From body weight" value={`${base.toFixed(2)} L`} />
        <Stat label="Extra for exercise" value={`${exercise.toFixed(2)} L`} />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- calories */

export function CalorieCalculator() {
  const [sex, setSex] = useState<"male" | "female">("male");
  const [age, setAge] = useState("30");
  const [weight, setWeight] = useState("70");
  const [height, setHeight] = useState("175");
  const [activity, setActivity] = useState("1.55");

  const bmr =
    sex === "male"
      ? 10 * num(weight) + 6.25 * num(height) - 5 * num(age) + 5
      : 10 * num(weight) + 6.25 * num(height) - 5 * num(age) - 161;
  const tdee = bmr * Number(activity);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <Segmented
          ariaLabel="Sex"
          value={sex}
          onChange={setSex}
          options={[
            { value: "male", label: "Male" },
            { value: "female", label: "Female" },
          ]}
        />
        <div className="mt-4 grid grid-cols-3 gap-3">
          <Field label="Age">
            <input className="input mono" value={age} onChange={(event) => setAge(event.target.value)} inputMode="numeric" />
          </Field>
          <Field label="Weight (kg)">
            <input className="input mono" value={weight} onChange={(event) => setWeight(event.target.value)} inputMode="decimal" />
          </Field>
          <Field label="Height (cm)">
            <input className="input mono" value={height} onChange={(event) => setHeight(event.target.value)} inputMode="numeric" />
          </Field>
        </div>
        <Field label="Activity level" className="mt-3">
          <select className="select" value={activity} onChange={(event) => setActivity(event.target.value)}>
            <option value="1.2">Sedentary — desk work, little exercise</option>
            <option value="1.375">Light — 1–3 sessions a week</option>
            <option value="1.55">Moderate — 3–5 sessions a week</option>
            <option value="1.725">Active — 6–7 sessions a week</option>
            <option value="1.9">Very active — physical job or twice daily</option>
          </select>
        </Field>
      </div>
      <div className="panel flex flex-col justify-center gap-3 p-5">
        <Stat label="Basal metabolic rate" value={`${Math.round(bmr)} kcal`} sub="energy used at rest" />
        <Stat label="Daily energy need" value={`${Math.round(tdee)} kcal`} />
        <div className="grid grid-cols-3 gap-2">
          <Stat label="Lose weight" value={`${Math.round(tdee - 400)}`} />
          <Stat label="Maintain" value={`${Math.round(tdee)}`} />
          <Stat label="Gain" value={`${Math.round(tdee + 400)}`} />
        </div>
        <p className="text-[12.5px] text-ink-muted">
          Estimates from the Mifflin-St Jeor equation. Not medical advice.
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ heart zones */

export function HeartRateZones() {
  const [age, setAge] = useState("30");
  const [resting, setResting] = useState("60");

  const max = 220 - num(age);
  const reserve = max - num(resting);
  const zones = [
    { name: "Zone 1 · recovery", low: 0.5, high: 0.6 },
    { name: "Zone 2 · aerobic base", low: 0.6, high: 0.7 },
    { name: "Zone 3 · tempo", low: 0.7, high: 0.8 },
    { name: "Zone 4 · threshold", low: 0.8, high: 0.9 },
    { name: "Zone 5 · maximum", low: 0.9, high: 1 },
  ];

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Age">
            <input className="input mono" value={age} onChange={(event) => setAge(event.target.value)} inputMode="numeric" />
          </Field>
          <Field label="Resting heart rate">
            <input className="input mono" value={resting} onChange={(event) => setResting(event.target.value)} inputMode="numeric" />
          </Field>
        </div>
        <div className="mt-4">
          <Stat label="Estimated maximum" value={`${Math.round(max)} bpm`} sub="220 minus age" />
        </div>
        <p className="mt-3 text-[12.5px] text-ink-muted">
          Zones use the heart-rate reserve method, which is more personal than percentages of maximum
          alone.
        </p>
      </div>
      <div className="panel p-5">
        <ul className="divide-y divide-line border-y border-line">
          {zones.map((zone) => (
            <li key={zone.name} className="flex items-center justify-between py-2.5 text-[13.5px]">
              <span>{zone.name}</span>
              <span className="mono text-ink-muted">
                {Math.round(num(resting) + reserve * zone.low)}–{Math.round(num(resting) + reserve * zone.high)} bpm
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------- pace */

export function PaceCalculator() {
  const [distance, setDistance] = useState("10");
  const [minutes, setMinutes] = useState("50");
  const [seconds, setSeconds] = useState("0");

  const totalSeconds = num(minutes) * 60 + num(seconds);
  const distanceValue = Math.max(0.001, num(distance));
  const perKm = totalSeconds / distanceValue;
  const perMile = totalSeconds / (distanceValue * 0.621371);
  const speed = (distanceValue / totalSeconds) * 3600;

  const format = (value: number) =>
    Number.isFinite(value) ? `${Math.floor(value / 60)}:${String(Math.round(value % 60)).padStart(2, "0")}` : "—";

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <div className="grid grid-cols-3 gap-3">
          <Field label="Distance (km)">
            <input className="input mono" value={distance} onChange={(event) => setDistance(event.target.value)} inputMode="decimal" />
          </Field>
          <Field label="Minutes">
            <input className="input mono" value={minutes} onChange={(event) => setMinutes(event.target.value)} inputMode="numeric" />
          </Field>
          <Field label="Seconds">
            <input className="input mono" value={seconds} onChange={(event) => setSeconds(event.target.value)} inputMode="numeric" />
          </Field>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {[
            ["5K", "5"],
            ["10K", "10"],
            ["Half", "21.0975"],
            ["Marathon", "42.195"],
          ].map(([label, value]) => (
            <button key={label} type="button" className="chip" onClick={() => setDistance(value)}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="panel flex flex-col justify-center gap-3 p-5">
        <Stat label="Pace per kilometre" value={`${format(perKm)} /km`} />
        <Stat label="Pace per mile" value={`${format(perMile)} /mi`} />
        <Stat label="Average speed" value={`${speed.toFixed(2)} km/h`} />
        <p className="text-[12.5px] text-ink-muted">Even pacing assumed. Hills and stops will change the real result.</p>
      </div>
    </div>
  );
}
