"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Field, Notice, Spinner } from "@/components/ui";
import { Icon } from "@/components/icons";
import { apiGet, apiSend, todayISO } from "@/lib/api";

type Item = {
  id: string;
  title: string;
  day: string;
  time: string | null;
  priority: string;
  done: boolean;
};

type Note = { id: string; title: string; content: string; updatedAt: string };

function labelFor(day: string) {
  const [year, month, date] = day.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(year, (month ?? 1) - 1, date ?? 1));
}

export function DriflareDay() {
  const [day, setDay] = useState(todayISO());
  const [items, setItems] = useState<Item[]>([]);
  const [note, setNote] = useState<Note | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("");
  const [savingNote, setSavingNote] = useState(false);
  const timer = useRef<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [planner, notes] = await Promise.all([
        apiGet<{ items: Item[] }>("/api/planner"),
        apiGet<{ notes: Note[] }>("/api/notes"),
      ]);
      setItems(planner.items);
      setError(null);
      const existing = notes.notes.find((entry) => entry.title === `Day · ${todayISO()}`);
      if (existing) setNote(existing);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load your day");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const timeline = useMemo(
    () =>
      items
        .filter((item) => item.day === day && item.time)
        .sort((a, b) => (a.time ?? "").localeCompare(b.time ?? "")),
    [items, day],
  );
  const checklist = useMemo(
    () => items.filter((item) => item.day === day && !item.time),
    [items, day],
  );

  async function addItem() {
    if (!title.trim()) return;
    const payload = await apiSend<{ item: Item }>("/api/planner", "POST", {
      title: title.trim(),
      day,
      time: time || null,
      priority: "normal",
    });
    setItems((current) => [payload.item, ...current]);
    setTitle("");
    setTime("");
  }

  async function toggle(item: Item) {
    setItems((current) => current.map((row) => (row.id === item.id ? { ...row, done: !row.done } : row)));
    await apiSend("/api/planner", "PATCH", { id: item.id, done: !item.done });
  }

  async function remove(item: Item) {
    setItems((current) => current.filter((row) => row.id !== item.id));
    await apiSend(`/api/planner?id=${item.id}`, "DELETE");
  }

  function saveNote(next: string) {
    if (!note) return;
    const updated = { ...note, content: next };
    setNote(updated);
    setSavingNote(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      void apiSend("/api/notes", "PATCH", { id: note.id, content: next }).finally(() =>
        setSavingNote(false),
      );
    }, 700);
  }

  async function createNote() {
    const payload = await apiSend<{ note: Note }>("/api/notes", "POST", {
      title: `Day · ${todayISO()}`,
    });
    setNote(payload.note);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
      <div className="panel p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="heading text-[17px]">{labelFor(day)}</h2>
          <input
            type="date"
            className="input w-auto"
            value={day}
            onChange={(event) => setDay(event.target.value)}
            aria-label="Choose day"
          />
        </div>

        <form
          className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto_auto]"
          onSubmit={(event) => {
            event.preventDefault();
            void addItem();
          }}
        >
          <Field label="What is happening?">
            <input
              className="input"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Team call, dentist, focus block…"
            />
          </Field>
          <Field label="Time">
            <input type="time" className="input" value={time} onChange={(event) => setTime(event.target.value)} />
          </Field>
          <div className="flex items-end">
            <button type="submit" className="btn btn-primary" disabled={!title.trim()}>
              <Icon name="plus" size={15} />
            </button>
          </div>
        </form>

        {loading ? (
          <div className="mt-5"><Spinner label="Loading" /></div>
        ) : error ? (
          <div className="mt-5"><Notice tone="error">{error}</Notice></div>
        ) : (
          <div className="mt-5">
            <h3 className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Timeline</h3>
            <ul className="mt-2 divide-y divide-line border-y border-line">
              {timeline.map((item) => (
                <li key={item.id} className="flex items-center gap-3 py-2.5">
                  <span className="mono w-14 shrink-0 text-[13px] text-ink-muted">{item.time}</span>
                  <span className={`flex-1 text-[14px] ${item.done ? "text-ink-muted line-through" : ""}`}>
                    {item.title}
                  </span>
                  <button type="button" className="btn btn-ghost btn-sm !px-1.5" aria-label="Delete" onClick={() => void remove(item)}>
                    <Icon name="trash" size={14} />
                  </button>
                </li>
              ))}
              {timeline.length === 0 && (
                <li className="py-4 text-[13.5px] text-ink-muted">No timed items yet.</li>
              )}
            </ul>

            <h3 className="mt-6 text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">
              To do today
            </h3>
            <ul className="mt-2 divide-y divide-line border-y border-line">
              {checklist.map((item) => (
                <li key={item.id} className="flex items-center gap-3 py-2.5">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-[#087f5b]"
                    checked={item.done}
                    onChange={() => void toggle(item)}
                    aria-label={`Mark ${item.title} as done`}
                  />
                  <span className={`flex-1 text-[14px] ${item.done ? "text-ink-muted line-through" : ""}`}>
                    {item.title}
                  </span>
                  <button type="button" className="btn btn-ghost btn-sm !px-1.5" aria-label="Delete" onClick={() => void remove(item)}>
                    <Icon name="trash" size={14} />
                  </button>
                </li>
              ))}
              {checklist.length === 0 && (
                <li className="py-4 text-[13.5px] text-ink-muted">
                  No untimed tasks for this day.
                </li>
              )}
            </ul>
          </div>
        )}
      </div>

      <div className="panel p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">
            Scratchpad for today
          </h2>
          <span className="mono text-[12px] text-ink-muted">
            {note ? (savingNote ? "saving…" : "saved") : ""}
          </span>
        </div>
        {note ? (
          <>
            <textarea
              className="textarea mt-3 h-[420px] font-sans text-[15px]"
              value={note.content}
              onChange={(event) => saveNote(event.target.value)}
              placeholder="Notes for the day: what matters, what can wait."
            />
          </>
        ) : (
          <div className="mt-4">
            <Notice>
              Driflare Day keeps one scratchpad for today&apos;s notes.
            </Notice>
            <button type="button" className="btn btn-primary mt-4" onClick={() => void createNote()}>
              Start today&apos;s notes
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
