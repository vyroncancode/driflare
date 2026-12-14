"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Notice, Stat, useLocalState } from "@/components/ui";
import { Icon } from "@/components/icons";
import { FractionDisplay } from "@/components/fraction-display";

/* --------------------------------------------------------------------- GPA */

const gradePoints: Record<string, number> = {
  "A+": 4, A: 4, "A-": 3.7, "B+": 3.3, B: 3, "B-": 2.7, "C+": 2.3, C: 2, "C-": 1.7, "D+": 1.3, D: 1, F: 0,
};

type Course = { id: string; name: string; grade: string; credits: string };

export function GpaCalculator() {
  const [courses, setCourses] = useState<Course[]>([
    { id: "1", name: "Design systems", grade: "A", credits: "30" },
    { id: "2", name: "Statistics", grade: "B+", credits: "20" },
    { id: "3", name: "Web development", grade: "A-", credits: "30" },
  ]);

  const totalCredits = courses.reduce((sum, course) => sum + (Number(course.credits) || 0), 0);
  const points = courses.reduce(
    (sum, course) => sum + (gradePoints[course.grade] ?? 0) * (Number(course.credits) || 0),
    0,
  );
  const gpa = totalCredits ? points / totalCredits : 0;

  return (
    <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
      <div className="panel p-5">
        <table className="w-full text-[13.5px]">
          <thead>
            <tr className="text-left text-[12px] uppercase tracking-[0.06em] text-ink-muted">
              <th className="pb-2 font-medium">Course</th>
              <th className="pb-2 font-medium">Grade</th>
              <th className="pb-2 font-medium">Credits</th>
              <th className="pb-2" />
            </tr>
          </thead>
          <tbody>
            {courses.map((course, index) => (
              <tr key={course.id}>
                <td className="py-1.5 pr-2">
                  <input
                    className="input"
                    value={course.name}
                    onChange={(event) => setCourses(courses.map((row, i) => (i === index ? { ...row, name: event.target.value } : row)))}
                  />
                </td>
                <td className="py-1.5 pr-2">
                  <select
                    className="select"
                    value={course.grade}
                    onChange={(event) => setCourses(courses.map((row, i) => (i === index ? { ...row, grade: event.target.value } : row)))}
                  >
                    {Object.keys(gradePoints).map((grade) => (
                      <option key={grade} value={grade}>
                        {grade}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="py-1.5 pr-2">
                  <input
                    className="input mono"
                    value={course.credits}
                    inputMode="numeric"
                    onChange={(event) => setCourses(courses.map((row, i) => (i === index ? { ...row, credits: event.target.value } : row)))}
                  />
                </td>
                <td className="py-1.5">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm !px-1.5"
                    aria-label="Remove course"
                    onClick={() => setCourses(courses.filter((_, i) => i !== index))}
                  >
                    <Icon name="trash" size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <button
          type="button"
          className="btn btn-secondary btn-sm mt-3"
          onClick={() => setCourses([...courses, { id: crypto.randomUUID(), name: "", grade: "A", credits: "10" }])}
        >
          <Icon name="plus" size={14} />
          Add course
        </button>
      </div>
      <div className="panel flex flex-col justify-center gap-3 p-5">
        <Stat label="GPA (4.0 scale)" value={gpa.toFixed(2)} />
        <Stat label="Credits counted" value={totalCredits} />
        <Stat label="Grade points" value={points.toFixed(1)} />
        <div className="mt-2">
          <CopyButton value={`GPA ${gpa.toFixed(2)} across ${totalCredits} credits`} label="Copy summary" />
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- fraction */

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

export function FractionCalculator() {
  const [a, setA] = useState("1");
  const [b, setB] = useState("2");
  const [c, setC] = useState("1");
  const [d, setD] = useState("3");
  const [op, setOp] = useState<"+" | "-" | "×" | "÷">("+");

  const result = useMemo(() => {
    const values = [a, b, c, d];
    if (values.some((value) => !/^-?\d+$/.test(value.trim()))) {
      return { numerator: 0, denominator: 1, decimal: 0, error: "Enter whole numbers in all four fraction cells." };
    }
    const n1 = Number(a);
    const d1 = Number(b);
    const n2 = Number(c);
    const d2 = Number(d);
    if (![n1, d1, n2, d2].every(Number.isSafeInteger)) {
      return { numerator: 0, denominator: 1, decimal: 0, error: "Use whole numbers within the safe calculation range." };
    }
    if (d1 === 0 || d2 === 0) {
      return { numerator: 0, denominator: 1, decimal: 0, error: "A denominator cannot be zero." };
    }
    let numerator = 0;
    let denominator = 1;
    if (op === "+") {
      numerator = n1 * d2 + n2 * d1;
      denominator = d1 * d2;
    } else if (op === "-") {
      numerator = n1 * d2 - n2 * d1;
      denominator = d1 * d2;
    } else if (op === "×") {
      numerator = n1 * n2;
      denominator = d1 * d2;
    } else {
      numerator = n1 * d2;
      denominator = d1 * n2;
    }
    if (!Number.isSafeInteger(numerator) || !Number.isSafeInteger(denominator)) {
      return { numerator: 0, denominator: 1, decimal: 0, error: "These values are too large to calculate safely." };
    }
    if (denominator === 0) return { numerator: 0, denominator: 1, decimal: 0, error: "Division by a fraction with a numerator of zero is undefined." };
    const sign = denominator < 0 ? -1 : 1;
    const divisor = gcd(numerator, denominator) || 1;
    const simpleN = (sign * numerator) / divisor;
    const simpleD = Math.abs(denominator) / divisor;
    return {
      decimal: simpleN / simpleD,
      numerator: simpleN,
      denominator: simpleD,
      error: null,
    };
  }, [a, b, c, d, op]);
  const resultText = result.denominator === 1 ? `${result.numerator}` : `${result.numerator}/${result.denominator}`;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <p className="text-[13px] text-ink-muted">Enter each whole number in its own cell. The horizontal bar separates numerator and denominator.</p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-5">
          <div className="grid w-24 gap-1.5">
            <label className="sr-only" htmlFor="fraction-a-numerator">First numerator</label>
            <input id="fraction-a-numerator" className="input mono text-center" inputMode="numeric" value={a} onChange={(e) => setA(e.target.value)} aria-label="First numerator" />
            <span className="mx-1 border-t-2 border-ink-soft" />
            <label className="sr-only" htmlFor="fraction-a-denominator">First denominator</label>
            <input id="fraction-a-denominator" className="input mono text-center" inputMode="numeric" value={b} onChange={(e) => setB(e.target.value)} aria-label="First denominator" />
          </div>
          <select className="select w-16 text-center text-lg" value={op} onChange={(e) => setOp(e.target.value as typeof op)} aria-label="Operation">
            {["+", "-", "×", "÷"].map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
          <div className="grid w-24 gap-1.5">
            <label className="sr-only" htmlFor="fraction-b-numerator">Second numerator</label>
            <input id="fraction-b-numerator" className="input mono text-center" inputMode="numeric" value={c} onChange={(e) => setC(e.target.value)} aria-label="Second numerator" />
            <span className="mx-1 border-t-2 border-ink-soft" />
            <label className="sr-only" htmlFor="fraction-b-denominator">Second denominator</label>
            <input id="fraction-b-denominator" className="input mono text-center" inputMode="numeric" value={d} onChange={(e) => setD(e.target.value)} aria-label="Second denominator" />
          </div>
        </div>
        <p className="mt-4 text-[12.5px] text-ink-muted">
          Fractions are simplified automatically. Mixed-number form is shown when the answer is greater than one.
        </p>
      </div>
      <div className="panel flex flex-col justify-center gap-3 p-5">
        {result.error ? (
          <Notice tone="error">{result.error}</Notice>
        ) : (
          <>
            <p className="text-[11.5px] uppercase tracking-[0.06em] text-ink-muted">Simplified answer</p>
            <div className="flex min-h-20 items-center justify-center text-[32px] font-medium">
              <FractionDisplay numerator={result.numerator} denominator={result.denominator} mixed />
            </div>
            <Stat label="Decimal" value={result.decimal.toFixed(4)} />
            <div className="mt-2">
              <CopyButton value={resultText} label="Copy result" />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------- quiz */

type Question = { id: string; prompt: string; options: string[]; correct: number };
type Quiz = { id: string; title: string; questions: Question[] };

export function QuizMaker() {
  const [quizzes, setQuizzes] = useLocalState<Quiz[]>("driflare-quizzes", []);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [title, setTitle] = useState("");

  const active = quizzes.find((quiz) => quiz.id === activeId) ?? null;

  function createQuiz() {
    const quiz: Quiz = {
      id: crypto.randomUUID(),
      title: title.trim() || "Untitled quiz",
      questions: [{ id: crypto.randomUUID(), prompt: "", options: ["", "", "", ""], correct: 0 }],
    };
    setQuizzes([quiz, ...quizzes]);
    setActiveId(quiz.id);
    setTitle("");
    setAnswers({});
    setSubmitted(false);
  }

  function updateQuiz(changes: Partial<Quiz>) {
    if (!active) return;
    setQuizzes(quizzes.map((quiz) => (quiz.id === active.id ? { ...quiz, ...changes } : quiz)));
  }

  const score = active
    ? active.questions.filter((question) => answers[question.id] === question.correct).length
    : 0;

  return (
    <div className="grid gap-5 lg:grid-cols-[260px_1fr]">
      <aside className="panel p-4">
        <Field label="New quiz title">
          <input className="input" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Cell biology" />
        </Field>
        <button type="button" className="btn btn-primary mt-3 w-full" onClick={createQuiz}>
          <Icon name="plus" size={15} />
          Create quiz
        </button>
        <ul className="mt-3 max-h-72 overflow-y-auto">
          {quizzes.map((quiz) => (
            <li key={quiz.id}>
              <button
                type="button"
                onClick={() => {
                  setActiveId(quiz.id);
                  setSubmitted(false);
                  setAnswers({});
                }}
                className={`w-full rounded-md px-2.5 py-2 text-left text-[13px] ${quiz.id === activeId ? "bg-surface-2 font-medium" : "hover:bg-surface-2"}`}
              >
                <span className="block truncate">{quiz.title}</span>
                <span className="mono text-[11.5px] text-ink-muted">{quiz.questions.length} questions</span>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <div className="panel p-5">
        {active ? (
          <>
            <Field label="Quiz title">
              <input className="input" value={active.title} onChange={(event) => updateQuiz({ title: event.target.value })} />
            </Field>
            <div className="mt-4 grid gap-4">
              {active.questions.map((question, index) => (
                <div key={question.id} className="rounded-lg border border-line p-3">
                  <div className="flex items-center justify-between">
                    <span className="mono text-[12px] text-ink-muted">Question {index + 1}</span>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm !px-1.5"
                      aria-label="Remove question"
                      onClick={() => updateQuiz({ questions: active.questions.filter((item) => item.id !== question.id) })}
                    >
                      <Icon name="trash" size={14} />
                    </button>
                  </div>
                  <input
                    className="input mt-2"
                    value={question.prompt}
                    placeholder="Question"
                    onChange={(event) =>
                      updateQuiz({ questions: active.questions.map((item) => (item.id === question.id ? { ...item, prompt: event.target.value } : item)) })
                    }
                  />
                  <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                    {question.options.map((option, optionIndex) => (
                      <label key={optionIndex} className="flex items-center gap-2">
                        <input
                          type="radio"
                          className="h-3.5 w-3.5 accent-[#087f5b]"
                          checked={question.correct === optionIndex}
                          onChange={() =>
                            updateQuiz({ questions: active.questions.map((item) => (item.id === question.id ? { ...item, correct: optionIndex } : item)) })
                          }
                          aria-label={`Mark option ${optionIndex + 1} correct`}
                        />
                        <input
                          className="input"
                          value={option}
                          placeholder={`Option ${optionIndex + 1}`}
                          onChange={(event) =>
                            updateQuiz({
                              questions: active.questions.map((item) =>
                                item.id === question.id
                                  ? { ...item, options: item.options.map((value, i) => (i === optionIndex ? event.target.value : value)) }
                                  : item,
                              ),
                            })
                          }
                        />
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  updateQuiz({
                    questions: [...active.questions, { id: crypto.randomUUID(), prompt: "", options: ["", "", "", ""], correct: 0 }],
                  })
                }
              >
                <Icon name="plus" size={14} />
                Add question
              </button>
              {submitted && (
                <span className="mono ml-auto text-[13px]">
                  Score {score} / {active.questions.length}
                </span>
              )}
            </div>

            <div className="mt-5 grid gap-3">
              {active.questions.map((question) => (
                <div key={`take-${question.id}`} className="rounded-lg border border-line p-3">
                  <p className="text-[13.5px] font-medium">{question.prompt || "Untitled question"}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {question.options.filter(Boolean).map((option, optionIndex) => {
                      const chosen = answers[question.id] === optionIndex;
                      const correct = submitted && question.correct === optionIndex;
                      const wrong = submitted && chosen && question.correct !== optionIndex;
                      return (
                        <button
                          key={`${question.id}-${optionIndex}`}
                          type="button"
                          className={`chip ${chosen ? "chip-active" : ""} ${correct ? "!border-brand !bg-brand-tint !text-brand" : ""} ${wrong ? "!border-red-400 !text-red-600" : ""}`}
                          onClick={() => !submitted && setAnswers({ ...answers, [question.id]: optionIndex })}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <button type="button" className="btn btn-primary mt-4" onClick={() => setSubmitted(true)}>
              Check answers
            </button>
          </>
        ) : (
          <Notice>Create a quiz to add questions, mark the correct answer and try it.</Notice>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- vocabulary */

type Word = { id: string; word: string; meaning: string; known: boolean };

export function VocabularyBuilder() {
  const [list, setList] = useLocalState<Word[]>("driflare-vocabulary", []);
  const [word, setWord] = useState("");
  const [meaning, setMeaning] = useState("");
  const [quizMode, setQuizMode] = useState(false);

  const unknown = list.filter((item) => !item.known);
  const current = quizMode ? unknown[0] : null;

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
      <div className="panel p-5">
        <Field label="Word">
          <input className="input" value={word} onChange={(event) => setWord(event.target.value)} />
        </Field>
        <Field label="Meaning" className="mt-3">
          <textarea className="textarea h-20 font-sans text-[14px]" value={meaning} onChange={(event) => setMeaning(event.target.value)} />
        </Field>
        <button
          type="button"
          className="btn btn-primary mt-3"
          disabled={!word.trim() || !meaning.trim()}
          onClick={() => {
            setList([{ id: crypto.randomUUID(), word: word.trim(), meaning: meaning.trim(), known: false }, ...list]);
            setWord("");
            setMeaning("");
          }}
        >
          <Icon name="plus" size={15} />
          Save word
        </button>
        <p className="mt-4 text-[12.5px] text-ink-muted">
          {list.length} words saved · {unknown.length} still to learn
        </p>
      </div>

      <div className="panel p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">Review</h2>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setQuizMode((value) => !value)}>
            {quizMode ? "Show list" : "Start review"}
          </button>
        </div>
        {quizMode ? (
          current ? (
            <div className="mt-4">
              <p className="heading text-[22px]">{current.word}</p>
              <MeaningReveal meaning={current.meaning} />
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setList(list.map((item) => (item.id === current.id ? { ...item, known: true } : item)))}
                >
                  I know it
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setList(list.map((item) => (item.id === current.id ? { ...item, known: false } : item)).sort((a, b) => (a.id === current.id ? 1 : b.id === current.id ? -1 : 0)))}
                >
                  Keep for later
                </button>
              </div>
            </div>
          ) : (
            <Notice tone="success">Every saved word is marked known. Add more to keep going.</Notice>
          )
        ) : (
          <ul className="mt-3 max-h-72 divide-y divide-line overflow-y-auto border-y border-line">
            {list.map((item) => (
              <li key={item.id} className="flex items-start gap-2 py-2.5">
                <span className="min-w-0 flex-1">
                  <span className="block text-[13.5px] font-medium">{item.word}</span>
                  <span className="block text-[12.5px] text-ink-muted">{item.meaning}</span>
                </span>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm !px-1.5"
                  aria-label="Remove word"
                  onClick={() => setList(list.filter((entry) => entry.id !== item.id))}
                >
                  <Icon name="trash" size={14} />
                </button>
              </li>
            ))}
            {list.length === 0 && <li className="py-4 text-[13px] text-ink-muted">No words saved yet.</li>}
          </ul>
        )}
      </div>
    </div>
  );
}

function MeaningReveal({ meaning }: { meaning: string }) {
  const [shown, setShown] = useState(false);
  return (
    <div className="mt-2">
      {shown ? (
        <p className="text-[14px] text-ink-soft">{meaning}</p>
      ) : (
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShown(true)}>
          Show meaning
        </button>
      )}
    </div>
  );
}

/* -------------------------------------------------------- periodic table */

export function MathPractice() {
  const [operation, setOperation] = useState<"+" | "-" | "×" | "÷">("+");
  const [max, setMax] = useState(12);
  const [question, setQuestion] = useState({ a: 7, b: 8 });
  const [answer, setAnswer] = useState("");
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [feedback, setFeedback] = useState<string | null>(null);

  function next() {
    const a = Math.floor(Math.random() * max) + 1;
    const b = Math.floor(Math.random() * max) + 1;
    setQuestion({ a, b });
  }

  const expected =
    operation === "+" ? question.a + question.b
      : operation === "-" ? question.a - question.b
        : operation === "×" ? question.a * question.b
          : Number((question.a / question.b).toFixed(2));

  function check() {
    const value = Number(answer);
    const correct = Math.abs(value - expected) < 0.01;
    setScore({ correct: score.correct + (correct ? 1 : 0), total: score.total + 1 });
    setFeedback(correct ? "Correct." : `Not quite — the answer is ${expected}.`);
    setAnswer("");
    next();
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel p-5">
        <div className="flex flex-wrap gap-2">
          {(["+", "-", "×", "÷"] as const).map((value) => (
            <button key={value} type="button" className={`chip ${operation === value ? "chip-active" : ""}`} onClick={() => setOperation(value)}>
              {value}
            </button>
          ))}
        </div>
        <Field label={`Numbers up to ${max}`} className="mt-4">
          <input type="range" min={5} max={20} value={max} onChange={(event) => setMax(Number(event.target.value))} className="w-full accent-[#087f5b]" />
        </Field>
        <div className="mt-5 text-center">
          <p className="mono text-[34px]">
            {question.a} {operation} {question.b}
          </p>
          <div className="mt-3 flex justify-center gap-2">
            <input
              className="input mono w-28 text-center"
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") check();
              }}
              inputMode="decimal"
              aria-label="Your answer"
            />
            <button type="button" className="btn btn-primary" onClick={check}>
              Check
            </button>
          </div>
          {feedback && <p className="mt-3 text-[13.5px] text-ink-soft">{feedback}</p>}
        </div>
      </div>
      <div className="panel p-5">
        <div className="grid grid-cols-2 gap-3">
          <Stat label="Correct" value={score.correct} />
          <Stat label="Attempted" value={score.total} />
        </div>
        <p className="mt-3 text-[13.5px] text-ink-soft">
          {score.total
            ? `${Math.round((score.correct / score.total) * 100)}% accuracy so far.`
            : "Answer a question to start the score."}
        </p>
        <button type="button" className="btn btn-secondary btn-sm mt-4" onClick={() => { setScore({ correct: 0, total: 0 }); setFeedback(null); next(); }}>
          Reset score
        </button>
        <p className="mt-4 text-[12.5px] text-ink-muted">
          Division answers are rounded to two decimals. Good for tables practice; not a substitute for
          worked examples.
        </p>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------- reading tracker */

type Book = { id: string; title: string; author: string; pages: number; read: number };

export function ReadingTracker() {
  const [books, setBooks] = useLocalState<Book[]>("driflare-books", []);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [pages, setPages] = useState("300");

  const totalPages = books.reduce((sum, book) => sum + book.read, 0);
  const finished = books.filter((book) => book.read >= book.pages).length;

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
      <div className="panel p-5">
        <form
          className="grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (!title.trim()) return;
            setBooks([{ id: crypto.randomUUID(), title: title.trim(), author: author.trim(), pages: Math.max(1, Number(pages) || 1), read: 0 }, ...books]);
            setTitle("");
            setAuthor("");
          }}
        >
          <Field label="Book title">
            <input className="input" value={title} onChange={(event) => setTitle(event.target.value)} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Author">
              <input className="input" value={author} onChange={(event) => setAuthor(event.target.value)} />
            </Field>
            <Field label="Pages">
              <input className="input mono" value={pages} onChange={(event) => setPages(event.target.value)} inputMode="numeric" />
            </Field>
          </div>
          <button type="submit" className="btn btn-primary justify-self-start" disabled={!title.trim()}>
            <Icon name="plus" size={15} />
            Add book
          </button>
        </form>
      </div>

      <div className="panel p-5">
        <div className="grid grid-cols-3 gap-3">
          <Stat label="Books" value={books.length} />
          <Stat label="Finished" value={finished} />
          <Stat label="Pages read" value={totalPages} />
        </div>
        <ul className="mt-4 grid max-h-72 gap-2 overflow-y-auto">
          {books.map((book) => {
            const percent = Math.min(100, Math.round((book.read / book.pages) * 100));
            return (
              <li key={book.id} className="rounded-lg border border-line px-3 py-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-[13.5px] font-medium">{book.title}</p>
                    <p className="text-[12px] text-ink-muted">
                      {book.author || "Unknown author"} · {book.read} / {book.pages} pages
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm !px-1.5"
                    aria-label="Remove book"
                    onClick={() => setBooks(books.filter((item) => item.id !== book.id))}
                  >
                    <Icon name="trash" size={14} />
                  </button>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-3">
                  <div className="h-full rounded-full bg-brand" style={{ width: `${percent}%` }} />
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <input
                    type="number"
                    className="input mono h-8 w-20 text-[12px]"
                    value={book.read}
                    onChange={(event) =>
                      setBooks(books.map((item) => (item.id === book.id ? { ...item, read: Math.min(item.pages, Math.max(0, Number(event.target.value) || 0)) } : item)))
                    }
                    aria-label={`Pages read of ${book.title}`}
                  />
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setBooks(books.map((item) => (item.id === book.id ? { ...item, read: Math.min(item.pages, item.read + 10) } : item)))}
                  >
                    +10 pages
                  </button>
                  <span className="mono ml-auto text-[12px] text-ink-muted">{percent}%</span>
                </div>
              </li>
            );
          })}
          {books.length === 0 && <li className="text-[13.5px] text-ink-muted">No books logged yet.</li>}
        </ul>
      </div>
    </div>
  );
}
