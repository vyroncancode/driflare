"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Field, Notice, Spinner, Stat, useLocalState } from "@/components/ui";
import { Icon } from "@/components/icons";
import { apiGet, apiSend, todayISO } from "@/lib/api";

/* ------------------------------------------------------------ habit tracker */

type Habit = { id: string; name: string; createdAt: string };
type Check = { habitId: string; day: string };

export function HabitTracker() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [checks, setChecks] = useState<Check[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");

  const load = useCallback(async () => {
    try {
      const payload = await apiGet<{ habits: Habit[]; checks: Check[] }>("/api/habits");
      setHabits(payload.habits);
      setChecks(payload.checks);
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load your habits");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const days = useMemo(() => {
    const list: string[] = [];
    for (let index = 29; index >= 0; index -= 1) {
      const date = new Date();
      date.setDate(date.getDate() - index);
      list.push(date.toISOString().slice(0, 10));
    }
    return list;
  }, []);

  async function addHabit() {
    if (!name.trim()) return;
    const payload = await apiSend<{ habit: Habit }>("/api/habits", "POST", { name: name.trim() });
    setHabits([...habits, payload.habit]);
    setName("");
  }

  async function toggle(habitId: string, day: string) {
    const exists = checks.some((check) => check.habitId === habitId && check.day === day);
    setChecks(
      exists
        ? checks.filter((check) => !(check.habitId === habitId && check.day === day))
        : [...checks, { habitId, day }],
    );
    await apiSend("/api/habits/check", "POST", { habitId, day, checked: !exists });
  }

  function streak(habitId: string) {
    let count = 0;
    for (let index = days.length - 1; index >= 0; index -= 1) {
      const day = days[index];
      if (checks.some((check) => check.habitId === habitId && check.day === day)) count += 1;
      else break;
    }
    return count;
  }

  return (
    <div className="grid gap-5">
      <div className="panel p-5">
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            void addHabit();
          }}
        >
          <Field label="New habit" className="min-w-56 flex-1">
            <input className="input" value={name} onChange={(event) => setName(event.target.value)} placeholder="Read 20 pages, walk 8,000 steps…" />
          </Field>
          <button type="submit" className="btn btn-primary" disabled={!name.trim()}>
            <Icon name="plus" size={15} />
            Add habit
          </button>
        </form>
        {error && <div className="mt-3"><Notice tone="error">{error}</Notice></div>}
      </div>

      <div className="panel p-5">
        {loading ? (
          <Spinner label="Loading habits" />
        ) : habits.length === 0 ? (
          <Notice>Add a habit above to start the 30-day grid.</Notice>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-[12px]">
              <thead>
                <tr>
                  <th className="sticky left-0 bg-surface px-2 py-2 text-left font-medium text-ink-muted">Habit</th>
                  {days.map((day) => (
                    <th key={day} className="px-0.5 py-2 text-center font-normal text-ink-muted">
                      {Number(day.slice(-2))}
                    </th>
                  ))}
                  <th className="px-2 py-2 text-right font-medium text-ink-muted">Streak</th>
                </tr>
              </thead>
              <tbody>
                {habits.map((habit) => (
                  <tr key={habit.id} className="border-t border-line">
                    <td className="sticky left-0 max-w-40 truncate bg-surface px-2 py-2 font-medium">{habit.name}</td>
                    {days.map((day) => {
                      const checked = checks.some((check) => check.habitId === habit.id && check.day === day);
                      const isToday = day === todayISO();
                      return (
                        <td key={day} className="px-0.5 py-1.5 text-center">
                          <button
                            type="button"
                            aria-label={`${habit.name} on ${day}`}
                            onClick={() => void toggle(habit.id, day)}
                            className={`h-5 w-5 rounded-[4px] border transition ${
                              checked ? "border-brand bg-brand" : `border-line hover:border-brand ${isToday ? "bg-surface-3" : "bg-surface-2"}`
                            }`}
                          />
                        </td>
                      );
                    })}
                    <td className="mono px-2 py-2 text-right">{streak(habit.id)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[12.5px] text-ink-muted">
            Ticks save instantly against your anonymous session. Completed today:{" "}
            {habits.filter((habit) => checks.some((check) => check.habitId === habit.id && check.day === todayISO())).length} of {habits.length}
          </p>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => void load()}>
            <Icon name="refresh" size={14} />
            Refresh
          </button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- goal tracker */

type Goal = { id: string; title: string; target: number; current: number; due: string };

export function GoalTracker() {
  const [goals, setGoals, ready] = useLocalState<Goal[]>("driflare-goals", []);
  const [title, setTitle] = useState("");
  const [target, setTarget] = useState("10");
  const [due, setDue] = useState("");

  const update = (next: Goal[]) => setGoals(next);

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
      <div className="panel p-5">
        <form
          className="grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (!title.trim()) return;
            update([
              ...goals,
              { id: crypto.randomUUID(), title: title.trim(), target: Math.max(1, Number(target) || 1), current: 0, due },
            ]);
            setTitle("");
            setDue("");
          }}
        >
          <Field label="Goal">
            <input className="input" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Finish the portfolio" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Target">
              <input className="input mono" value={target} onChange={(event) => setTarget(event.target.value)} inputMode="numeric" />
            </Field>
            <Field label="Deadline">
              <input type="date" className="input" value={due} onChange={(event) => setDue(event.target.value)} />
            </Field>
          </div>
          <button type="submit" className="btn btn-primary justify-self-start" disabled={!title.trim()}>
            <Icon name="target" size={15} />
            Add goal
          </button>
        </form>
        <p className="mt-4 text-[12.5px] text-ink-muted">Goals are stored in this browser only.</p>
      </div>

      <div className="panel p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Progress</h2>
          {goals.length > 0 && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => update([])}>
              Clear all
            </button>
          )}
        </div>
        <ul className="mt-3 grid gap-3">
          {goals.map((goal) => {
            const percent = Math.min(100, Math.round((goal.current / goal.target) * 100));
            return (
              <li key={goal.id} className="rounded-lg border border-line px-3 py-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[14px] font-medium">{goal.title}</p>
                    <p className="mono text-[12px] text-ink-muted">
                      {goal.current} / {goal.target}
                      {goal.due ? ` · due ${goal.due}` : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm !px-1.5"
                    aria-label="Remove goal"
                    onClick={() => update(goals.filter((item) => item.id !== goal.id))}
                  >
                    <Icon name="trash" size={14} />
                  </button>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-3">
                  <div className="h-full rounded-full bg-brand" style={{ width: `${percent}%` }} />
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => update(goals.map((item) => (item.id === goal.id ? { ...item, current: Math.max(0, item.current - 1) } : item)))}
                  >
                    <Icon name="minus" size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => update(goals.map((item) => (item.id === goal.id ? { ...item, current: Math.min(item.target, item.current + 1) } : item)))}
                  >
                    Log progress
                  </button>
                  <span className="mono ml-auto text-[12px] text-ink-muted">{percent}%</span>
                </div>
              </li>
            );
          })}
          {ready && goals.length === 0 && <li className="text-[13.5px] text-ink-muted">No goals yet. Add one to begin.</li>}
        </ul>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- meeting notes */

type Meeting = {
  id: string;
  title: string;
  date: string;
  attendees: string;
  agenda: string;
  notes: string;
  actions: string;
};

export function MeetingNotes() {
  const [meetings, setMeetings] = useLocalState<Meeting[]>("driflare-meetings", []);
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = meetings.find((meeting) => meeting.id === activeId) ?? null;

  function create() {
    const meeting: Meeting = {
      id: crypto.randomUUID(),
      title: "Untitled meeting",
      date: todayISO(),
      attendees: "",
      agenda: "",
      notes: "",
      actions: "",
    };
    setMeetings([meeting, ...meetings]);
    setActiveId(meeting.id);
  }

  function update(changes: Partial<Meeting>) {
    if (!active) return;
    setMeetings(meetings.map((meeting) => (meeting.id === active.id ? { ...meeting, ...changes } : meeting)));
  }

  const summary = active
    ? [
        `# ${active.title}`,
        `Date: ${active.date}`,
        active.attendees && `Attendees: ${active.attendees}`,
        "",
        "## Agenda",
        active.agenda,
        "",
        "## Notes",
        active.notes,
        "",
        "## Action items",
        active.actions,
      ]
        .filter(Boolean)
        .join("\n")
    : "";

  return (
    <div className="grid gap-5 lg:grid-cols-[260px_1fr]">
      <aside className="panel p-4">
        <button type="button" className="btn btn-primary w-full" onClick={create}>
          <Icon name="plus" size={15} />
          New meeting
        </button>
        <ul className="mt-3 max-h-80 overflow-y-auto">
          {meetings.map((meeting) => (
            <li key={meeting.id}>
              <button
                type="button"
                onClick={() => setActiveId(meeting.id)}
                className={`w-full rounded-md px-2.5 py-2 text-left text-[13px] ${meeting.id === activeId ? "bg-surface-2 font-medium" : "hover:bg-surface-2"}`}
              >
                <span className="block truncate">{meeting.title}</span>
                <span className="mono text-[11.5px] text-ink-muted">{meeting.date}</span>
              </button>
            </li>
          ))}
          {meetings.length === 0 && <li className="px-2 py-3 text-[13px] text-ink-muted">No meetings saved.</li>}
        </ul>
      </aside>

      <div className="panel p-5">
        {active ? (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Meeting title">
                <input className="input" value={active.title} onChange={(event) => update({ title: event.target.value })} />
              </Field>
              <Field label="Date">
                <input type="date" className="input" value={active.date} onChange={(event) => update({ date: event.target.value })} />
              </Field>
            </div>
            <Field label="Attendees" className="mt-3">
              <input className="input" value={active.attendees} onChange={(event) => update({ attendees: event.target.value })} placeholder="Names, comma separated" />
            </Field>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Field label="Agenda">
                <textarea className="textarea h-32 font-sans text-[13.5px]" value={active.agenda} onChange={(event) => update({ agenda: event.target.value })} />
              </Field>
              <Field label="Notes and decisions">
                <textarea className="textarea h-32 font-sans text-[13.5px]" value={active.notes} onChange={(event) => update({ notes: event.target.value })} />
              </Field>
            </div>
            <Field label="Action items" className="mt-3" hint="One per line, with an owner where possible.">
              <textarea className="textarea h-24 font-sans text-[13.5px]" value={active.actions} onChange={(event) => update({ actions: event.target.value })} />
            </Field>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => navigator.clipboard.writeText(summary).catch(() => undefined)}
              >
                Copy as Markdown
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setMeetings(meetings.filter((meeting) => meeting.id !== active.id));
                  setActiveId(null);
                }}
              >
                Delete meeting
              </button>
            </div>
          </>
        ) : (
          <Notice>Create a meeting to use the agenda, notes and action items template.</Notice>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------- weekly planner */

const weekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const slots = ["Morning", "Afternoon", "Evening"];

export function WeeklyPlanner() {
  const [plan, setPlan, ready] = useLocalState<Record<string, string>>("driflare-week", {});

  const weekNumber = useMemo(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 1);
    return Math.ceil(((now.getTime() - start.getTime()) / 86400000 + start.getDay() + 1) / 7);
  }, []);

  return (
    <div className="panel p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="heading text-[17px]">Week {weekNumber}</h2>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPlan({})}>
          Clear the week
        </button>
      </div>
      <div className="mt-4 grid gap-2 md:grid-cols-7">
        {weekDays.map((day) => (
          <div key={day} className="rounded-lg border border-line">
            <p className="border-b border-line bg-surface-2 px-2 py-1.5 text-[12px] font-medium">{day}</p>
            <div className="grid gap-1 p-1.5">
              {slots.map((slot) => {
                const key = `${day}-${slot}`;
                return (
                  <label key={slot} className="block">
                    <span className="text-[10.5px] uppercase tracking-[0.06em] text-ink-muted">{slot}</span>
                    <textarea
                      className="textarea min-h-16 text-[12px]"
                      value={plan[key] ?? ""}
                      onChange={(event) => setPlan({ ...plan, [key]: event.target.value })}
                      placeholder="—"
                    />
                  </label>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Stat
          label="Slots filled"
          value={`${Object.values(plan).filter((value) => value.trim()).length} / 21`}
        />
        <Stat label="Saved" value={ready ? "In this browser" : "Loading"} />
      </div>
    </div>
  );
}
