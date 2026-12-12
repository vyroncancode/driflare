"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Field, Notice, Stat } from "@/components/ui";
import { useLocalState } from "@/components/ui";
import { Icon } from "@/components/icons";

type Phase = "focus" | "short" | "long";
type LogEntry = { phase: Phase; endedAt: string; minutes: number };

const labels: Record<Phase, string> = { focus: "Focus", short: "Short break", long: "Long break" };

export function PomodoroTimer() {
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [shortMinutes, setShortMinutes] = useState(5);
  const [longMinutes, setLongMinutes] = useState(15);
  const [phase, setPhase] = useState<Phase>("focus");
  const [remaining, setRemaining] = useState(focusMinutes * 60);
  const [running, setRunning] = useState(false);
  const [log, setLog, ready] = useLocalState<LogEntry[]>("driflare-pomodoro-log", []);
  const [round, setRound] = useState(1);
  const [sound, setSound] = useState(true);
  const endRef = useRef<number | null>(null);

  const durationFor = useCallback(
    (value: Phase) => (value === "focus" ? focusMinutes : value === "short" ? shortMinutes : longMinutes) * 60,
    [focusMinutes, shortMinutes, longMinutes],
  );

  useEffect(() => {
    if (!running) setRemaining(durationFor(phase));
  }, [phase, durationFor, running]);

  const advance = useCallback(() => {
    setLog(
      [
        { phase, endedAt: new Date().toISOString(), minutes: durationFor(phase) / 60 },
        ...log,
      ].slice(0, 40),
    );
    if (phase === "focus") {
      const next = round % 4 === 0 ? "long" : "short";
      setPhase(next);
      setRound((value) => value + 1);
    } else {
      setPhase("focus");
    }
  }, [phase, round, setLog, durationFor]);

  useEffect(() => {
    if (!running) return;
    endRef.current = Date.now() + remaining * 1000;
    const timer = window.setInterval(() => {
      if (endRef.current === null) return;
      const left = Math.max(0, Math.round((endRef.current - Date.now()) / 1000));
      setRemaining(left);
      if (left <= 0) {
        window.clearInterval(timer);
        setRunning(false);
        if (sound) {
          try {
            const context = new AudioContext();
            const oscillator = context.createOscillator();
            const gain = context.createGain();
            oscillator.connect(gain);
            gain.connect(context.destination);
            oscillator.frequency.value = 880;
            gain.gain.value = 0.12;
            oscillator.start();
            oscillator.stop(context.currentTime + 0.5);
          } catch {
            /* audio not available */
          }
        }
        advance();
      }
    }, 500);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const minutes = String(Math.floor(remaining / 60)).padStart(2, "0");
  const seconds = String(remaining % 60).padStart(2, "0");
  const total = durationFor(phase);
  const progress = total ? ((total - remaining) / total) * 100 : 0;
  const focusBlocks = log.filter((entry) => entry.phase === "focus").length;

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
      <div className="panel flex flex-col items-center justify-center gap-5 p-8">
        <div className="text-center">
          <p className="text-[12.5px] uppercase tracking-[0.08em] text-ink-muted">
            {labels[phase]} · round {round}
          </p>
          <p className="mono mt-2 text-[64px] leading-none tabular-nums">
            {minutes}:{seconds}
          </p>
          <div className="mt-4 h-1.5 w-56 overflow-hidden rounded-full bg-surface-3">
            <div
              className="h-full rounded-full bg-brand transition-[width] duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setRunning((value) => !value)}
          >
            <Icon name={running ? "pause" : "play"} size={15} />
            {running ? "Pause" : "Start"}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setRunning(false);
              setRemaining(durationFor(phase));
            }}
          >
            <Icon name="reset" size={15} />
            Reset block
          </button>
          <button type="button" className="btn btn-ghost" onClick={advance}>
            Skip to next
          </button>
        </div>
        <label className="flex items-center gap-2.5 text-[13.5px] text-ink-soft">
          <input
            type="checkbox"
            className="h-4 w-4 accent-[#087f5b]"
            checked={sound}
            onChange={(event) => setSound(event.target.checked)}
          />
          Play a tone when the block ends
        </label>
      </div>

      <div className="panel p-5">
        <div className="grid grid-cols-3 gap-3">
          <Field label="Focus (min)">
            <input
              className="input mono"
              inputMode="numeric"
              value={focusMinutes}
              onChange={(event) => setFocusMinutes(Number(event.target.value) || 1)}
            />
          </Field>
          <Field label="Short break">
            <input
              className="input mono"
              inputMode="numeric"
              value={shortMinutes}
              onChange={(event) => setShortMinutes(Number(event.target.value) || 1)}
            />
          </Field>
          <Field label="Long break">
            <input
              className="input mono"
              inputMode="numeric"
              value={longMinutes}
              onChange={(event) => setLongMinutes(Number(event.target.value) || 1)}
            />
          </Field>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <Stat label="Focus blocks logged" value={ready ? focusBlocks : "—"} />
          <Stat
            label="Total focus time"
            value={ready ? `${log.filter((e) => e.phase === "focus").reduce((sum, e) => sum + e.minutes, 0)} min` : "—"}
          />
        </div>

        <h2 className="mt-6 text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Session log</h2>
        <ul className="mono mt-2 max-h-52 space-y-1 overflow-y-auto text-[13px] text-ink-soft">
          {log.map((entry, index) => (
            <li key={`${entry.endedAt}-${index}`} className="flex justify-between border-b border-line py-1.5">
              <span>{labels[entry.phase]}</span>
              <span className="text-ink-muted">{new Date(entry.endedAt).toLocaleTimeString()}</span>
            </li>
          ))}
          {log.length === 0 && (
            <li className="text-ink-muted">
              {ready ? "No completed blocks yet." : "Loading log…"}
            </li>
          )}
        </ul>
        {log.length > 0 && (
          <button
            type="button"
            className="btn btn-secondary btn-sm mt-3"
            onClick={() => setLog([])}
          >
            Clear log
          </button>
        )}
        <div className="mt-4">
          <Notice>
            The timer uses a timestamp rather than a simple counter, so it stays accurate if the tab
            is backgrounded. The log is stored in this browser only.
          </Notice>
        </div>
      </div>
    </div>
  );
}
