"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Field, Notice, Spinner } from "@/components/ui";
import { Icon } from "@/components/icons";
import { apiGet, apiSend, todayISO } from "@/lib/api";

type Item = {
  id: string;
  kind: string;
  title: string;
  notes: string;
  day: string;
  time: string | null;
  priority: string;
  done: boolean;
  createdAt: string;
};

const priorityStyles: Record<string, string> = {
  high: "border-red-300 text-red-700 dark:border-red-500/40 dark:text-red-300",
  low: "border-line text-ink-muted",
  normal: "border-line text-ink-soft",
};

export function TaskPlanner() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [day, setDay] = useState(todayISO());
  const [priority, setPriority] = useState("normal");
  const [time, setTime] = useState("");
  const [filter, setFilter] = useState<"today" | "open" | "all">("today");

  const load = useCallback(async () => {
    try {
      const payload = await apiGet<{ items: Item[] }>("/api/planner");
      setItems(payload.items);
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load your tasks");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function create() {
    if (!title.trim()) return;
    const payload = await apiSend<{ item: Item }>("/api/planner", "POST", {
      title: title.trim(),
      day,
      priority,
      time: time || null,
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

  async function carryOver() {
    const today = todayISO();
    const overdue = items.filter((item) => !item.done && item.day < today);
    await Promise.all(overdue.map((item) => apiSend("/api/planner", "PATCH", { id: item.id, day: today })));
    void load();
  }

  const visible = useMemo(() => {
    const today = todayISO();
    if (filter === "today") return items.filter((item) => item.day === today);
    if (filter === "open") return items.filter((item) => !item.done);
    return items;
  }, [items, filter]);

  const sorted = useMemo(
    () =>
      [...visible].sort((a, b) => {
        if (a.day !== b.day) return a.day < b.day ? -1 : 1;
        if (a.time !== b.time) return (a.time ?? "") < (b.time ?? "") ? -1 : 1;
        return a.createdAt < b.createdAt ? -1 : 1;
      }),
    [visible],
  );

  const overdueCount = items.filter((item) => !item.done && item.day < todayISO()).length;

  return (
    <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
      <div className="panel p-5">
        <form
          className="grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            void create();
          }}
        >
          <Field label="New task">
            <input
              className="input"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Send the invoice to the client"
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Day">
              <input type="date" className="input" value={day} onChange={(event) => setDay(event.target.value)} />
            </Field>
            <Field label="Time (optional)">
              <input type="time" className="input" value={time} onChange={(event) => setTime(event.target.value)} />
            </Field>
            <Field label="Priority">
              <select className="select" value={priority} onChange={(event) => setPriority(event.target.value)}>
                <option value="low">Low</option>
                <option value="normal">Normal</option>
                <option value="high">High</option>
              </select>
            </Field>
          </div>
          <button type="submit" className="btn btn-primary justify-self-start" disabled={!title.trim()}>
            <Icon name="plus" size={15} />
            Add task
          </button>
        </form>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          {(
            [
              ["today", "Today"],
              ["open", "All open"],
              ["all", "Everything"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={`chip ${filter === value ? "chip-active" : ""}`}
              onClick={() => setFilter(value)}
            >
              {label}
            </button>
          ))}
          {overdueCount > 0 && (
            <button type="button" className="btn btn-secondary btn-sm ml-auto" onClick={() => void carryOver()}>
              Move {overdueCount} overdue to today
            </button>
          )}
        </div>

        {loading ? (
          <div className="mt-5"><Spinner label="Loading your tasks" /></div>
        ) : error ? (
          <div className="mt-5">
            <Notice tone="error">{error}</Notice>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {sorted.map((item) => (
              <li key={item.id} className="flex items-start gap-3 py-3">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 accent-[#087f5b]"
                  checked={item.done}
                  onChange={() => void toggle(item)}
                  aria-label={`Mark ${item.title} as done`}
                />
                <div className="min-w-0 flex-1">
                  <p className={`text-[14px] ${item.done ? "text-ink-muted line-through" : ""}`}>
                    {item.title}
                  </p>
                  <p className="mono mt-0.5 flex flex-wrap gap-2 text-[12px] text-ink-muted">
                    <span>{item.day}</span>
                    {item.time && <span>{item.time}</span>}
                    <span className={`rounded border px-1.5 ${priorityStyles[item.priority] ?? ""}`}>
                      {item.priority}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm !px-1.5"
                  aria-label="Delete task"
                  onClick={() => void remove(item)}
                >
                  <Icon name="trash" size={14} />
                </button>
              </li>
            ))}
            {sorted.length === 0 && (
              <li className="py-8 text-center text-[13.5px] text-ink-muted">
                Nothing here yet. Add a task above.
              </li>
            )}
          </ul>
        )}
      </div>

      <div className="panel p-5">
        <h2 className="text-[13px] font-medium uppercase tracking-[0.06em] text-ink-muted">
          Progress
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div className="panel-sunken px-4 py-3">
            <p className="text-[11.5px] uppercase tracking-[0.06em] text-ink-muted">Done today</p>
            <p className="stat-value mt-1">
              {items.filter((item) => item.done && item.day === todayISO()).length}
            </p>
          </div>
          <div className="panel-sunken px-4 py-3">
            <p className="text-[11.5px] uppercase tracking-[0.06em] text-ink-muted">Open</p>
            <p className="stat-value mt-1">{items.filter((item) => !item.done).length}</p>
          </div>
        </div>
        <div className="mt-5">
          <Notice>
            Your tasks are saved against an anonymous session, so they are still here next time you
            open this page in the same browser. No account, no email address.
          </Notice>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm mt-4"
          onClick={async () => {
            await Promise.all(items.map((item) => apiSend(`/api/planner?id=${item.id}`, "DELETE")));
            setItems([]);
          }}
        >
          Clear all tasks
        </button>
      </div>
    </div>
  );
}
