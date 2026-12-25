import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { pieces, roman } from "../worker/roman.ts";
import type { Profile } from "./App";
import { allUnits, deva, kindOf, partsOf, pieceWith, shown, soFarClip, soundIn, soundOf, tipOf, unitsOf, voiceOf, wrongFor, type City, type Kind } from "./letters.ts";
import { clip } from "./voice";
import type { Writing } from "./world";

type Hint = Profile["hint"];
export type Item = { text: string; audio: string; meaning: string; units: string[] };
type Card = { kind: "meet" | "check" | "build"; item: Item; unit: string };
const mix = <T,>(a: T[]) => a.map((x) => [Math.random(), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
// Three new letters, a check on each, then the next three. Every word ends by being put together.
const cardsFor = (items: Item[]) => items.flatMap((item) => {
  const out: Card[] = [];
  for (let i = 0; i < item.units.length; i += 3) {
    const some = item.units.slice(i, i + 3);
    out.push(...some.map((unit) => ({ kind: "meet" as const, item, unit })), ...mix(some).map((unit) => ({ kind: "check" as const, item, unit })));
  }
  return [...out, { kind: "build" as const, item, unit: "" }];
});
const spell = (t: string, hint: Hint) => (hint === "hi" ? deva(t) : roman(t).toLowerCase());
const TITLE: Record<Kind, string> = { letter: "This letter says", mark: "With this mark, it says", join: "Joined, these say", ending: "With this ending, it says" };

export function Learn({ city, hint, items, progress, setSign, onKnown, onMiss, next }: { city: City; hint: Hint; items: Item[]; progress: ReactNode; setSign: (w: Writing) => void; onKnown: (u: string[]) => void; onMiss: (u: string[]) => void; next: () => void }) {
  const [cards, setCards] = useState(() => cardsFor(items));
  const [at, setAt] = useState(0);
  const card = cards[at]!;
  const forward = () => (at + 1 < cards.length ? setAt(at + 1) : next());
  const left = new Set(cards.slice(at).filter((c) => c.kind === "check").map((c) => c.unit)).size;
  // A missed letter comes back once more before the word is built.
  const again = () => setCards((all) => {
    const end = all.findIndex((c, i) => i > at && c.kind === "build");
    return all.slice(at + 1, end).some((c) => c.kind === "check" && c.unit === card.unit) ? all : [...all.slice(0, end), card, ...all.slice(end)];
  });
  const common = { city, hint, card, setSign };
  return (
    <>
      {progress}
      <div className="card" key={at}>
        {card.kind === "meet" && <Meet {...common} next={forward} />}
        {card.kind === "check" && <Check {...common} missed={() => { onMiss([card.unit]); again(); }} next={() => { onKnown([card.unit]); forward(); }} />}
        {card.kind === "build" && <BuildWord {...common} onMiss={onMiss} last={at + 1 === cards.length} next={forward} />}
      </div>
      {left > 0 && (
        <div className="row"><span className="quiet still">{left} new {left === 1 ? "letter" : "letters"} left</span>
          <button className="quiet" onClick={() => { onKnown(items.flatMap((i) => i.units)); next(); }}>I know these</button></div>
      )}
    </>
  );
}

type CardProps = { city: City; hint: Hint; card: Card; setSign: (w: Writing) => void; next: () => void };

function Meet({ city, hint, card: { item, unit }, setSign, next }: CardProps) {
  const kind = kindOf(unit);
  const piece = pieces(item.text)[pieceWith(item.text, unit)]!, cut = piece.text.lastIndexOf(unit); // the last one: a join can hold the same sign inside it
  const rest = piece.text.slice(0, cut), made = piece.text.slice(0, cut + unit.length); // ഫ + ാ = ഫാ, even when the piece goes on to ഫാം
  const whole = hint === "hi" ? deva(made) : made === piece.text ? piece.sound : roman(made).toLowerCase(), hear = () => clip(city, voiceOf(unit, city, item));
  // Joined letters show what they are made of; marks and endings show what they do to their letter.
  const sum: [string, string][] = kind === "join" ? [...partsOf(unit), unit].map((t) => [t, spell(t, hint)])
    : kind !== "letter" && rest ? [[rest, rest.length === 1 ? soundIn(rest, piece, hint) : spell(rest, hint)], [shown(unit), soundOf(unit, hint)], [made, whole]] : [];
  useLayoutEffect(() => {
    hear();
    setSign({ text: shown(unit), below: pieces(item.text).map((p) => ({ t: p.text, on: unitsOf(p.text).includes(unit) })) });
  }, []);
  const tip = tipOf(unit);
  return (
    <>
      <h1 tabIndex={-1}>{TITLE[kind]} <span className="hush" lang={city}>{shown(unit)}</span> <span lang={hint}>{kind === "mark" || kind === "ending" ? whole : soundIn(unit, piece, hint)}</span>.</h1>
      {tip && <p className="lead">{tip}</p>}
      {sum.length > 0 && (
        <ul className="sum">{sum.map(([t, s], i) => <li key={i}><b lang={city}>{t}</b><small lang={hint}>{s}</small></li>)}</ul>
      )}
      <button className="main" onClick={next}>Next</button>
      <div className="row"><button className="quiet" onClick={hear}>Hear it in the word</button></div>
    </>
  );
}

function Check({ city, hint, card: { item, unit }, setSign, missed, next }: Omit<CardProps, "card"> & { card: { unit: string; item: { units: string[]; text?: string; audio?: string } } } & { missed: () => void }) {
  const word = item.text && item.audio ? { text: item.text, audio: item.audio } : undefined;
  const label = (u: string, h = hint) => (u === unit && word ? soundIn(u, pieces(word.text)[pieceWith(word.text, u)]!, h) : soundOf(u, h));
  const [options] = useState(() => mix([unit, ...wrongFor(unit, city, item.units, label(unit, "en"))]));
  const [picked, setPicked] = useState("");
  useLayoutEffect(() => setSign({ text: shown(unit), below: [] }), []);
  const right = picked === unit;
  return (
    <>
      <h1 tabIndex={-1}>What does this say? <span className="hush" lang={city}>{shown(unit)}</span></h1>
      <div className="sounds">
        {options.map((u) => (
          <button key={u} lang={hint} className={picked === u ? (right ? "right" : "wrong") : ""} disabled={right}
            onClick={() => { clip(city, voiceOf(u, city, u === unit ? word : undefined)); setPicked(u); if (u === unit) setTimeout(next, 900); else missed(); }}>{label(u)}</button>
        ))}
      </div>
      <p className="note" role="status">{right ? "Yes." : picked && <>That sound is written <b lang={city}>{shown(picked)}</b>. Try again.</>}</p>
    </>
  );
}

function BuildWord({ city, hint, card: { item }, setSign, last, onMiss, next }: CardProps & { last: boolean; onMiss: (u: string[]) => void }) {
  const [list] = useState(() => pieces(item.text));
  const [tiles] = useState(() => mix(list.map((_, i) => i)));
  const [used, setUsed] = useState<number[]>([]);
  const [wrong, setWrong] = useState(-1);
  const want = list[used.length];
  const sound = (p: (typeof list)[number]) => (hint === "hi" ? deva(p.text) : p.sound);
  useLayoutEffect(() => {
    // Cut the real word, so its spaces stay.
    const word = item.text.normalize("NFC").replace(/[\u200b-\u200d]/g, "");
    let end = 0;
    for (const p of list.slice(0, used.length)) end = word.indexOf(p.text, end) + p.text.length;
    setSign({ text: word.slice(0, end), whole: word, below: list.map((_, i) => ({ t: "", on: i < used.length })) });
  }, [used]);
  if (!want) return (
    <>
      <h1 tabIndex={-1}>You can read this now.</h1>
      <p className="lead">It says <strong lang={hint}>{list.map(sound).join(" ")}</strong>, which means <strong lang={hint}>{item.meaning}</strong>.</p>
      <button className="main" onClick={next}>{last ? "Continue" : "Next word"}</button>
      <div className="row"><button className="quiet" onClick={() => clip(city, item.audio)}>Hear it again</button></div>
    </>
  );
  return (
    <>
      <h1 tabIndex={-1}>Now put the word together.</h1>
      <p className="lead" aria-live="polite">{wrong >= 0 && <>That one is <strong lang={hint}>{sound(list[wrong]!)}</strong>. </>}Find <strong lang={hint}>{sound(want)}</strong>.</p>
      <div className="tiles bits">
        {tiles.map((i) => (
          <button key={i} lang={city} disabled={used.includes(i)} className={wrong === i ? "wrong" : ""}
            onClick={() => {
              if (list[i]!.text !== want.text) { onMiss(unitsOf(want.text).filter((u) => !unitsOf(list[i]!.text).includes(u))); return setWrong(i); }
              setWrong(-1); setUsed([...used, i]);
              clip(city, used.length + 1 === list.length ? item.audio : soFarClip(item.text, item.audio, used.length)); // the word grows as you hear it
            }}>{list[i]!.text}</button>
        ))}
      </div>
    </>
  );
}

/** Letters missed earlier, asked again. One that is missed here comes back at the end. */
export function Practice({ city, hint, units, progress, setSign, onMiss, onRight, next }: { city: City; hint: Hint; units: string[]; progress?: ReactNode; setSign: (w: Writing) => void; onMiss: (u: string[]) => void; onRight: (u: string) => void; next: () => void }) {
  const [queue, setQueue] = useState(units);
  const [at, setAt] = useState(0);
  const slipped = useRef(false);
  const unit = queue[at];
  const left = queue.length - at;
  useLayoutEffect(() => {
    slipped.current = false;
    if (!unit) setSign({ text: units.slice(0, 6).map(shown).join("  ") });
  }, [at]);
  if (!unit) return (
    <>
      <h1 tabIndex={-1}>That's all of them for now.</h1>
      <p className="lead">Letters leave this list once you get them right on two separate tries.</p>
      <button className="main" onClick={next}>Back to the street</button>
    </>
  );
  return (
    <>
      {progress}
      <div className="card" key={at}>
        <Check city={city} hint={hint} setSign={setSign} card={{ unit, item: { units } }}
          missed={() => { if (slipped.current) return; slipped.current = true; onMiss([unit]); setQueue((q) => [...q, unit]); }}
          next={() => {
            if (!slipped.current && !queue.slice(0, at).includes(unit)) onRight(unit);
            if (progress && left === 1) return next();
            setAt(at + 1);
          }} />
      </div>
      <div className="row"><span className="quiet still">You missed {left === 1 ? "this one" : "these"} before. {left} left</span><button className="quiet" onClick={next}>Skip</button></div>
    </>
  );
}

const KINDS: [Kind, string][] = [["letter", "Letters"], ["mark", "Vowel marks"], ["join", "Joined letters"], ["ending", "Endings"]];
export function Alphabet({ city, hint, known, back }: { city: City; hint: Hint; known: Set<string>; back: () => void }) {
  const all = allUnits(city);
  return (
    <>
      <h1 tabIndex={-1}>You know {all.filter((u) => known.has(u)).length} of {all.length}.</h1>
      <p className="lead">These are all the letters on the signs here. Tap any one to hear it. Green ones you have learned.</p>
      {KINDS.map(([k, name]) => (
        <section className="group" key={k}>
          <h2>{name}</h2>
          <ul className="abc">{all.filter((u) => kindOf(u) === k).map((u) => (
            <li key={u}><button className={known.has(u) ? "known" : ""} onClick={() => clip(city, voiceOf(u, city))}><b lang={city}>{shown(u)}</b><small lang={hint}>{soundOf(u, hint)}{known.has(u) && <span className="hush">, learned</span>}</small></button></li>
          ))}</ul>
        </section>
      ))}
      <button className="main" onClick={back}>Back to the street</button>
    </>
  );
}
