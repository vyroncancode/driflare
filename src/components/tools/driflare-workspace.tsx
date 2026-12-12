"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Notice, Spinner } from "@/components/ui";
import { Icon } from "@/components/icons";
import { apiGet, apiSend } from "@/lib/api";

type Note = {
  id: string;
  title: string;
  content: string;
  pinned: boolean;
  updatedAt: string;
};

export function DriflareWorkspace() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");
  const timer = useRef<number | null>(null);

  const load = useCallback(async () => {
    try {
      const payload = await apiGet<{ notes: Note[] }>("/api/notes");
      setNotes(payload.notes);
      setActiveId((current) => current ?? payload.notes[0]?.id ?? null);
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load your notes");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const active = notes.find((note) => note.id === activeId) ?? null;

  const filtered = useMemo(() => {
    const list = query.trim()
      ? notes.filter((note) =>
          `${note.title} ${note.content}`.toLowerCase().includes(query.toLowerCase()),
        )
      : notes;
    return [...list].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return a.updatedAt < b.updatedAt ? 1 : -1;
    });
  }, [notes, query]);

  async function createNote() {
    const payload = await apiSend<{ note: Note }>("/api/notes", "POST", {});
    setNotes((current) => [payload.note, ...current]);
    setActiveId(payload.note.id);
  }

  async function patchNote(id: string, changes: Partial<Pick<Note, "title" | "content" | "pinned">>) {
    const response = await apiSend<{ note: Note }>("/api/notes", "PATCH", { id, ...changes });
    setNotes((current) =>
      current.map((note) => (note.id === id ? { ...note, ...response.note } : note)),
    );
  }

  function updateActive(changes: Partial<Note>) {
    if (!active) return;
    const next = { ...active, ...changes };
    setNotes((current) => current.map((note) => (note.id === next.id ? next : note)));
    setSaving(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      void patchNote(next.id, { title: next.title, content: next.content }).finally(() =>
        setSaving(false),
      );
    }, 700);
  }

  async function removeNote(id: string) {
    setNotes((current) => current.filter((note) => note.id !== id));
    if (activeId === id) setActiveId(null);
    await apiSend(`/api/notes?id=${id}`, "DELETE");
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
      <aside className="panel flex flex-col p-4">
        <button type="button" className="btn btn-primary w-full" onClick={() => void createNote()}>
          <Icon name="plus" size={15} />
          New note
        </button>
        <input
          className="input mt-3"
          placeholder="Search notes"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <ul className="mt-3 max-h-[420px] flex-1 overflow-y-auto">
          {loading && <li className="py-4"><Spinner label="Loading notes" /></li>}
          {filtered.map((note) => (
            <li key={note.id}>
              <button
                type="button"
                onClick={() => setActiveId(note.id)}
                className={`flex w-full items-start gap-2 rounded-lg px-3 py-2.5 text-left ${
                  note.id === activeId ? "bg-surface-2" : "hover:bg-surface-2"
                }`}
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13.5px] font-medium">
                    {note.title || "Untitled note"}
                  </span>
                  <span className="block truncate text-[12px] text-ink-muted">
                    {note.content.slice(0, 60) || "Empty note"}
                  </span>
                </span>
                {note.pinned && <Icon name="note" size={13} className="mt-0.5 text-brand" />}
              </button>
            </li>
          ))}
          {!loading && filtered.length === 0 && (
            <li className="px-3 py-6 text-[13.5px] text-ink-muted">No notes match that search.</li>
          )}
        </ul>
      </aside>

      <section className="panel p-5">
        {error && (
          <div className="mb-4">
            <Notice tone="error">{error}</Notice>
          </div>
        )}
        {active ? (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <input
                className="input flex-1 border-transparent bg-transparent px-0 text-[20px] font-medium focus:shadow-none"
                value={active.title}
                onChange={(event) => updateActive({ title: event.target.value })}
                aria-label="Note title"
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => void patchNote(active.id, { pinned: !active.pinned })}
              >
                {active.pinned ? "Unpin" : "Pin"}
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm !px-1.5 text-red-600"
                aria-label="Delete note"
                onClick={() => void removeNote(active.id)}
              >
                <Icon name="trash" size={15} />
              </button>
            </div>
            <p className="mono mt-1 text-[12px] text-ink-muted">
              Edited {new Date(active.updatedAt).toLocaleString()} ·{" "}
              {saving ? "saving…" : "saved"}
            </p>
            <textarea
              className="textarea mt-4 h-[380px] font-sans text-[15px]"
              value={active.content}
              onChange={(event) => updateActive({ content: event.target.value })}
              placeholder="Start writing."
            />
            <p className="mono mt-2 text-[12px] text-ink-muted">
              {active.content.trim() ? active.content.trim().split(/\s+/).length : 0} words ·{" "}
              {active.content.length} characters
            </p>
          </>
        ) : (
          <div className="flex h-full min-h-56 items-center justify-center">
            <div className="text-center">
              <p className="text-[14px] text-ink-soft">Create a note to get started.</p>
              <button type="button" className="btn btn-primary mt-3" onClick={() => void createNote()}>
                New note
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
