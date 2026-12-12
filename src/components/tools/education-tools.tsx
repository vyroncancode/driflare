"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Notice, Segmented, Stat } from "@/components/ui";
import { Icon } from "@/components/icons";
import { useLocalState } from "@/components/ui";

/* ------------------------------------------------------------ flashcard maker */

type Card = { id: string; question: string; answer: string; known: boolean };

export function FlashcardMaker() {
  const [cards, setCards, ready] = useLocalState<Card[]>("driflare-flashcards", []);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [studying, setStudying] = useState(false);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [order, setOrder] = useState<number[]>([]);

  const knownCount = cards.filter((card) => card.known).length;

  function startStudying() {
    const deck = cards.map((_, i) => i).sort(() => Math.random() - 0.5);
    setOrder(deck);
    setIndex(0);
    setFlipped(false);
    setStudying(true);
  }

  function mark(known: boolean) {
    const cardIndex = order[index];
    setCards(cards.map((card, i) => (i === cardIndex ? { ...card, known } : card)));
    if (index + 1 >= order.length) {
      setStudying(false);
    } else {
      setIndex(index + 1);
      setFlipped(false);
    }
  }

  if (studying && order.length > 0) {
    const card = cards[order[index]];
    return (
      <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
        <div className="panel flex min-h-64 flex-col justify-between p-6">
          <p className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">
            Card {index + 1} of {order.length}
          </p>
          <p className="mt-4 text-[19px] leading-relaxed">{flipped ? card.answer : card.question}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <button type="button" className="btn btn-secondary" onClick={() => setFlipped((v) => !v)}>
              {flipped ? "Show question" : "Show answer"}
            </button>
            {flipped && (
              <>
                <button type="button" className="btn btn-primary" onClick={() => mark(true)}>
                  <Icon name="check" size={15} />
                  I know this
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => mark(false)}>
                  Show again later
                </button>
              </>
            )}
          </div>
        </div>
        <div className="panel p-5">
          <div className="grid grid-cols-2 gap-3">
            <Stat label="Cards marked known" value={knownCount} />
            <Stat label="Still to learn" value={cards.length - knownCount} />
          </div>
          <button type="button" className="btn btn-secondary mt-4" onClick={() => setStudying(false)}>
            Back to the deck
          </button>
          <p className="mt-4 text-[12.5px] leading-relaxed text-ink-muted">
            Cards you mark as known stay marked. Start the deck again to shuffle everything,
            or add new cards below.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
      <div className="panel p-5">
        <h2 className="text-[13px] font-medium uppercase tracking-[0.06em] text-ink-muted">
          Add a card
        </h2>
        <Field label="Question" className="mt-3">
          <textarea
            className="textarea h-20 font-sans text-[14px]"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
          />
        </Field>
        <Field label="Answer" className="mt-3">
          <textarea
            className="textarea h-20 font-sans text-[14px]"
            value={answer}
            onChange={(event) => setAnswer(event.target.value)}
          />
        </Field>
        <button
          type="button"
          className="btn btn-primary mt-4"
          disabled={!question.trim() || !answer.trim()}
          onClick={() => {
            setCards([...cards, { id: crypto.randomUUID(), question, answer, known: false }]);
            setQuestion("");
            setAnswer("");
          }}
        >
          <Icon name="plus" size={15} />
          Add card
        </button>
      </div>

      <div className="panel p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-[13px] font-medium uppercase tracking-[0.06em] text-ink-muted">
            Deck ({cards.length})
          </h2>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={cards.length < 2 || !ready}
            onClick={startStudying}
          >
            Study this deck
          </button>
        </div>
        <ul className="mt-3 max-h-72 divide-y divide-line overflow-y-auto border-y border-line">
          {cards.map((card, i) => (
            <li key={card.id} className="flex items-start gap-3 py-2.5">
              <span className="mono mt-0.5 text-[12px] text-ink-muted">{i + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13.5px] font-medium">{card.question}</span>
                <span className="block text-[12.5px] text-ink-muted">{card.answer}</span>
              </span>
              {card.known && (
                <span className="mono rounded border border-brand/40 bg-brand-tint px-1.5 py-0.5 text-[10.5px] text-brand">
                  known
                </span>
              )}
              <button
                type="button"
                className="btn btn-ghost btn-sm !px-1.5"
                aria-label="Delete card"
                onClick={() => setCards(cards.filter((item) => item.id !== card.id))}
              >
                <Icon name="trash" size={14} />
              </button>
            </li>
          ))}
          {cards.length === 0 && (
            <li className="py-6 text-center text-[13.5px] text-ink-muted">
              {ready ? "Your deck is empty." : "Loading…"}
            </li>
          )}
        </ul>
        <p className="mt-3 text-[12.5px] text-ink-muted">
          Decks are saved in this browser. Nothing is uploaded to Driflare.
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ grade calculator */

type Assessment = { id: string; name: string; score: string; weight: string };

export function GradeCalculator() {
  const [items, setItems] = useState<Assessment[]>([
    { id: "1", name: "Midterm", score: "72", weight: "30" },
    { id: "2", name: "Coursework", score: "85", weight: "20" },
  ]);
  const [target, setTarget] = useState("70");

  const totalWeight = items.reduce((sum, item) => sum + (Number(item.weight) || 0), 0);
  const achieved = items.reduce(
    (sum, item) => sum + (Number(item.score) || 0) * ((Number(item.weight) || 0) / 100),
    0,
  );
  const remaining = Math.max(0, 100 - totalWeight);
  const needed = remaining > 0 ? ((Number(target) || 0) - achieved) / (remaining / 100) : null;

  return (
    <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
      <div className="panel p-5">
        <table className="w-full text-[13.5px]">
          <thead>
            <tr className="text-left text-[12px] uppercase tracking-[0.06em] text-ink-muted">
              <th className="pb-2 font-medium">Assessment</th>
              <th className="pb-2 font-medium">Score %</th>
              <th className="pb-2 font-medium">Weight %</th>
              <th className="pb-2" />
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => (
              <tr key={item.id}>
                <td className="py-1.5 pr-2">
                  <input
                    className="input"
                    value={item.name}
                    onChange={(event) =>
                      setItems(items.map((row, i) => (i === index ? { ...row, name: event.target.value } : row)))
                    }
                  />
                </td>
                <td className="py-1.5 pr-2">
                  <input
                    className="input mono"
                    inputMode="decimal"
                    value={item.score}
                    onChange={(event) =>
                      setItems(items.map((row, i) => (i === index ? { ...row, score: event.target.value } : row)))
                    }
                  />
                </td>
                <td className="py-1.5 pr-2">
                  <input
                    className="input mono"
                    inputMode="decimal"
                    value={item.weight}
                    onChange={(event) =>
                      setItems(items.map((row, i) => (i === index ? { ...row, weight: event.target.value } : row)))
                    }
                  />
                </td>
                <td className="py-1.5">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm !px-1.5"
                    aria-label="Remove"
                    onClick={() => setItems(items.filter((_, i) => i !== index))}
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
          onClick={() =>
            setItems([...items, { id: crypto.randomUUID(), name: "", score: "", weight: "" }])
          }
        >
          <Icon name="plus" size={14} />
          Add assessment
        </button>
      </div>

      <div className="panel p-5">
        <div className="grid grid-cols-2 gap-3">
          <Stat label="Weight accounted for" value={`${totalWeight}%`} />
          <Stat label="Grade so far" value={achieved.toFixed(1)} sub="weighted percentage points" />
        </div>
        <Field label="Target overall grade (%)" className="mt-5">
          <input
            className="input mono"
            inputMode="decimal"
            value={target}
            onChange={(event) => setTarget(event.target.value)}
          />
        </Field>
        <div className="mt-4">
          {needed !== null ? (
            needed <= 0 ? (
              <Notice tone="success">
                You have already reached this target, with {remaining}% of the work still to do.
              </Notice>
            ) : needed > 100 ? (
              <Notice tone="warn">
                You would need {needed.toFixed(1)}% on the remaining {remaining}%, which is above
                the maximum. Check the weights or the target.
              </Notice>
            ) : (
              <Notice>
                You need <span className="mono font-medium">{needed.toFixed(1)}%</span> across the
                remaining {remaining}% of the course.
              </Notice>
            )
          ) : (
            <Notice>The weights already add up to 100%, so there is nothing left to calculate.</Notice>
          )}
        </div>
        {totalWeight > 100 && (
          <div className="mt-4">
            <Notice tone="warn">The weights add up to more than 100%.</Notice>
          </div>
        )}
      </div>
    </div>
  );
}

/* --------------------------------------------------------- citation generator */

type SourceType = "book" | "web" | "journal";

export function CitationGenerator() {
  const [source, setSource] = useState<SourceType>("book");
  const [style, setStyle] = useState<"apa" | "mla">("apa");
  const [authors, setAuthors] = useState("Atwood, M.");
  const [year, setYear] = useState("2019");
  const [title, setTitle] = useState("The Testaments");
  const [publisher, setPublisher] = useState("Chatto & Windus");
  const [siteName, setSiteName] = useState("Driflare");
  const [url, setUrl] = useState("https://driflare.com");
  const [accessed, setAccessed] = useState(new Date().toISOString().slice(0, 10));
  const [journal, setJournal] = useState("Journal of Usable Technology");
  const [volume, setVolume] = useState("12");
  const [pages, setPages] = useState("45-58");

  const citation = useMemo(() => {
    if (style === "apa") {
      if (source === "book") return `${authors} (${year}). ${title}. ${publisher}.`;
      if (source === "web")
        return `${authors} (${year}). ${title}. ${siteName}. Retrieved ${accessed}, from ${url}`;
      return `${authors} (${year}). ${title}. ${journal}, ${volume}, ${pages}.`;
    }
    if (source === "book") return `${authors}. ${title}. ${publisher}, ${year}.`;
    if (source === "web")
      return `${authors}. "${title}." ${siteName}, ${year}, ${url}. Accessed ${accessed}.`;
    return `${authors}. "${title}." ${journal}, vol. ${volume}, ${year}, pp. ${pages}.`;
  }, [source, style, authors, year, title, publisher, siteName, url, accessed, journal, volume, pages]);

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
      <div className="panel p-5">
        <div className="grid gap-3">
          <Segmented
            ariaLabel="Style"
            value={style}
            onChange={setStyle}
            options={[
              { value: "apa", label: "APA 7" },
              { value: "mla", label: "MLA 9" },
            ]}
          />
          <Segmented
            ariaLabel="Source type"
            value={source}
            onChange={setSource}
            options={[
              { value: "book", label: "Book" },
              { value: "web", label: "Web page" },
              { value: "journal", label: "Journal article" },
            ]}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Author or authors">
            <input className="input" value={authors} onChange={(event) => setAuthors(event.target.value)} />
          </Field>
          <Field label="Year">
            <input className="input mono" value={year} onChange={(event) => setYear(event.target.value)} />
          </Field>
          <Field label="Title" className="sm:col-span-2">
            <input className="input" value={title} onChange={(event) => setTitle(event.target.value)} />
          </Field>
          {source === "book" && (
            <Field label="Publisher" className="sm:col-span-2">
              <input className="input" value={publisher} onChange={(event) => setPublisher(event.target.value)} />
            </Field>
          )}
          {source === "web" && (
            <>
              <Field label="Website name">
                <input className="input" value={siteName} onChange={(event) => setSiteName(event.target.value)} />
              </Field>
              <Field label="Date accessed">
                <input type="date" className="input" value={accessed} onChange={(event) => setAccessed(event.target.value)} />
              </Field>
              <Field label="URL" className="sm:col-span-2">
                <input className="input mono" value={url} onChange={(event) => setUrl(event.target.value)} />
              </Field>
            </>
          )}
          {source === "journal" && (
            <>
              <Field label="Journal name" className="sm:col-span-2">
                <input className="input" value={journal} onChange={(event) => setJournal(event.target.value)} />
              </Field>
              <Field label="Volume">
                <input className="input mono" value={volume} onChange={(event) => setVolume(event.target.value)} />
              </Field>
              <Field label="Pages">
                <input className="input mono" value={pages} onChange={(event) => setPages(event.target.value)} />
              </Field>
            </>
          )}
        </div>
      </div>

      <div className="panel p-5">
        <h2 className="text-[12.5px] uppercase tracking-[0.06em] text-ink-muted">
          {style === "apa" ? "APA 7 reference" : "MLA 9 reference"}
        </h2>
        <p className="mt-4 text-[15px] leading-relaxed">{citation}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <CopyButton value={citation} label="Copy reference" />
          <CopyButton value={`${citation} https://driflare.com/tool/citation-generator`} label="Copy with link" />
        </div>
        <p className="mt-5 text-[12.5px] leading-relaxed text-ink-muted">
          Check the punctuation against your institution&apos;s style guide before submitting. The
          generator formats the details you provide; it does not verify publication data.
        </p>
      </div>
    </div>
  );
}
