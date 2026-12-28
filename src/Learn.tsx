import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { pieces } from "../worker/roman.ts";
import type { Profile } from "./App";
import { allBeats, allUnits, beatClip, beatsOf, clipOf, deva, family, kindOf, nearMisses, partsOf, shown, soFarClip, soundIn, soundOf, standsAlone, tipOf, unitsOf, type Beat, type City, type Kind, type Said } from "./letters.ts";
import { finished, clip, hush } from "./voice";
import type { Writing } from "./world";

type Hint = Profile["hint"];
export type Item = { text: string; audio: string; meaning: string };
// tail: how much of the word has been read once this one is right. knew: syllables passed over because you read them before.
type Card = { kind: "meet" | "check" | "build"; item: Item; beat: Beat; fresh: string[]; of: number; again?: boolean; knew: string[] };
const mix = <T,>(a: T[]) => a.map((x) => [Math.random(), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);

/** Walks each word from left to right, one syllable at a time. A syllable with something new in it is shown first, then asked;
    one made of known parts is only asked. Nothing on a sign is left out; on labels, syllables you have read before are named, not asked. */
function cardsFor(items: Item[], known: Set<string>, every: boolean) {
  const have = new Set(known);
  return items.flatMap((item) => {
    const beats = beatsOf(item.text), out: Card[] = [];
    let knew: string[] = [];
    for (const beat of beats) {
      if (!every && have.has(beat.piece)) { knew.push(beat.piece); continue; }
      const fresh = [...new Set(unitsOf(beat.piece))].filter((u) => !have.has(u)), card = { item, beat, fresh, of: beats.length, knew };
      if (fresh.length) out.push({ kind: "meet", ...card });
      out.push({ kind: "check", ...card, knew: fresh.length ? [] : knew });
      [beat.piece, ...fresh].forEach((u) => have.add(u)); knew = [];
    }
    return [...out, { kind: "build" as const, item, beat: beats[0]!, fresh: [], of: beats.length, knew: [] }];
  });
}

export function Learn({ city, hint, items, known, every, leave, progress, setSign, onKnown, onMiss, next }: { leave?: boolean; city: City; hint: Hint; items: Item[]; known: Set<string>; every: boolean; progress: ReactNode; setSign: (w: Writing) => void; onKnown: (u: string[]) => void; onMiss: (u: string[]) => void; next: () => void }) {
  const [cards, setCards] = useState(() => cardsFor(items, known, every));
  const [at, setAt] = useState(0);
  const card = cards[at]!;
  const forward = () => (at + 1 < cards.length ? setAt(at + 1) : next());
  // A missed syllable comes back once more before the word is put together.
  const again = () => !card.again && setCards((all) => {
    const end = all.findIndex((c, i) => i > at && c.kind === "build");
    return all.slice(at + 1, end).some((c) => c.again && c.beat.chunk === card.beat.chunk) ? all : [...all.slice(0, end), { ...card, again: true, knew: [] }, ...all.slice(end)];
  });
  const word = items.indexOf(card.item) + 1;
  const common = { city, hint, card, setSign };
  return (
    <>
      {progress}
      <div className="card" key={at}>
        {card.kind === "meet" && <Meet {...common} known={known} next={forward} />}
        {card.kind === "check" && <Check city={city} hint={hint} setSign={setSign} beat={{ ...card.beat, text: card.item.text }} word={card.again ? undefined : card.item} knew={card.knew} missed={() => { onMiss([card.beat.chunk]); again(); }} next={() => { onKnown([card.beat.piece, ...unitsOf(card.beat.piece)]); forward(); }} />}
        {card.kind === "build" && <BuildWord {...common} onMiss={onMiss} last={at + 1 === cards.length} next={forward} />}
      </div>
      {(leave || card.kind !== "build") && (
        <div className="row"><span className="quiet still">{leave && `Line ${word} of ${items.length}${card.kind === "build" ? "" : ", "}`}{card.kind !== "build" && (card.again ? (leave ? "once more" : "Once more") : `${leave ? "part" : "Part"} ${card.beat.i + 1} of ${card.of}`)}</span>
          {leave ? <button className="quiet" onClick={next}>Stop here</button> : <button className="quiet" onClick={() => { onKnown(items.flatMap((i) => [...unitsOf(i.text), ...pieces(i.text).map((p) => p.text)])); next(); }}>I know these</button>}</div>
      )}
    </>
  );
}

type CardProps = { city: City; hint: Hint; card: Card; setSign: (w: Writing) => void; next: () => void };
/** A vowel sign has no sound of its own, so it is described by what it does to its letter. */
function doesWhat(u: string, hint: Hint) {
  const s = soundOf(u, hint), hi = hint === "hi";
  if (kindOf(u) === "mark") return hi ? `${s.replace(/ \(.*/, "")} की मात्रा` : `adds ${s.replace(/ \(.*/, "")}`;
  if (u === "ੱ") return hi ? "अगला अक्षर दोहरा" : "doubles the next letter";
  if (kindOf(u) === "ending") return u.length === 1 && (u.charCodeAt(0) & 0x7f) === 0x4d ? (hi ? s : u === "്" ? "short u" : "drops the a") : hi ? `अंत में ${s}` : `ends in ${s}`;
  return s;
}
const said = (b: Said, hint: Hint) => (hint === "hi" ? deva(b.said) : b.sound);
const Knew = ({ knew, city }: { knew: string[]; city: City }) => (knew.length > 5 ? <>You already know the {knew.length} syllables before it. </> : knew.length > 0 ? <>You already know {knew.map((k, i) => <span key={i}>{i > 0 && ", "}<b lang={city}>{k}</b></span>)}. </> : null);

function Meet({ city, hint, known, card: { item, beat, fresh, knew }, setSign, next }: CardProps & { known: Set<string> }) {
  const units = unitsOf(beat.piece), base = units[0]!;
  const parts = units.flatMap((u) => (kindOf(u) === "join" && fresh.includes(u) ? partsOf(u) : [u])); // a new joined letter is taken apart too
  const whole = hint === "hi" ? deva(beat.ownSaid) : beat.own;
  const mark = fresh.find((u) => kindOf(u) === "mark"), same = mark ? family(mark, city, base, (u) => known.has(u)) : [];
  const hear = () => clip(city, beatClip(beat.chunk));
  useLayoutEffect(() => {
    hear();
    const { word, from } = onBoard(item.text, beat.i);
    setSign({ text: beat.piece, below: pieces(word).map((p, i) => ({ t: p.text, on: i === beat.i - from })) });
  }, []);
  const silent = !/[aeiou]/.test(beat.own) && units.length === 1 && kindOf(base) === "letter"; // the n in dukaan
  const tip = silent ? "The a built into every letter is silent here." : tipOf(mark ?? fresh[0]!);
  return (
    <>
      <h1 tabIndex={-1}>This says <span className="hush" lang={city}>{beat.piece}</span> <span lang={hint}>{whole}</span>.</h1>
      <p className="lead"><Knew knew={knew} city={city} />{tip}{beat.chunk !== beat.piece && <> Listen for it at the end of <strong lang={hint}>{said(beat, hint)}</strong>.</>}</p>
      {parts.length > 1 && (
        <ul className="sum">{parts.map((u, i) => <li key={i}><b lang={city}>{shown(u)}</b><small lang={hint}>{i === 0 ? soundIn(u, beat, hint) : doesWhat(u, hint)}</small></li>)}<li><b lang={city}>{beat.piece}</b><small lang={hint}>{whole}</small></li></ul>
      )}
      <button className="main" onClick={next}>Next</button>
      <div className="row"><button className="quiet" onClick={hear}>Hear it again</button></div>
      {same.length > 0 && (
        <div className="same"><p>The same sign on other letters</p>
          <ul className="pieces">{same.map((b) => <li key={b.piece}><button onClick={() => clip(city, beatClip(b.chunk))}><b lang={city}>{b.piece}</b><small lang={hint}>{said(b, hint)}</small></button></li>)}</ul></div>
      )}
    </>
  );
}

/** Always a whole syllable. Once it is right, the word on the sign grows up to it. */
function Check({ city, hint, beat, word, knew = [], setSign, missed, next }: { city: City; hint: Hint; beat: Beat & { text: string }; word?: Item; knew?: string[]; setSign: (w: Writing) => void; missed: () => void; next: () => void }) {
  const [options] = useState(() => mix([beat, ...nearMisses(beat.text, beat.i, city)]));
  const [picked, setPicked] = useState("");
  useLayoutEffect(() => setSign({ text: beat.chunk, below: [] }), []);
  const right = picked === beat.chunk;
  const forward = () => finished(500, 1000).then((ok) => { if (ok) next(); });
  const pick = (o: { chunk: string }) => {
    setPicked(o.chunk);
    if (o.chunk !== beat.chunk) { if (allBeats(city).has(o.chunk)) clip(city, beatClip(o.chunk)); else hush(); return missed(); }
    if (!word) { clip(city, beatClip(beat.chunk)); return forward(); }
    clip(city, soFarClip(word.text, word.audio, beat.i));
    setSign(grown(word.text, beat.i + 1));
    forward();
  };
  return (
    <>
      <h1 tabIndex={-1}>What does this say? <span className="hush" lang={city}>{beat.chunk}</span></h1>
      {knew.length > 0 && <p className="lead"><Knew knew={knew} city={city} /></p>}
      <div className="sounds">
        {options.map((o) => (
          <button key={o.chunk} lang={hint} className={picked === o.chunk ? (right ? "right" : "wrong") : ""} disabled={right} onClick={() => pick(o)}>{said(o, hint)}</button>
        ))}
      </div>
      <p className="note" role="status">{right ? "Yes." : picked && <>That would be written <b lang={city}>{picked}</b>. Try again.</>}</p>
    </>
  );
}

/** A long line would be too small to read on the board, so the board shows only the word that syllable i is in. */
function onBoard(text: string, i: number) {
  let from = 0;
  if (pieces(text).length > 9) for (const word of text.split(/\s+/)) { const n = pieces(word).length; if (i < from + n) return { word, from }; from += n; }
  return { word: text, from: 0 };
}
/** The first n syllables of a word, in the place they have in the finished word. */
function grown(text: string, n: number): Writing {
  const { word: part, from } = onBoard(text, Math.max(0, n - 1));
  if (part !== text) return grown(part, n - from);
  const word = text.normalize("NFC").replace(/[\u200b-\u200d]/g, ""), list = pieces(text); // cut the real word, so its spaces stay
  let end = 0;
  for (const p of list.slice(0, n)) end = word.indexOf(p.text, end) + p.text.length;
  return { text: word.slice(0, end), whole: word, below: list.map((_, i) => ({ t: "", on: i < n })) };
}

function BuildWord({ city, hint, card: { item }, setSign, last, onMiss, next }: CardProps & { last: boolean; onMiss: (u: string[]) => void }) {
  const [list] = useState(() => pieces(item.text));
  const [tiles] = useState(() => mix(list.map((_, i) => i)));
  const [used, setUsed] = useState<number[]>([]);
  const [wrong, setWrong] = useState(-1);
  const want = list[used.length];
  const sound = (p: (typeof list)[number]) => (hint === "hi" ? deva(p.said) : p.sound);
  useLayoutEffect(() => setSign(grown(item.text, used.length)), [used]);
  if (!want) return (
    <>
      <h1 tabIndex={-1}>You read “<span lang={hint}>{item.meaning}</span>”.</h1>
      <p className="do">{list.length > 9 && <><strong lang={city}>{item.text}</strong> </>}It sounds like <strong lang={hint}>{list.map(sound).join(" ")}</strong>.</p>
      <button className="main" onClick={next}>{last ? "Continue" : "Next word"}</button>
      <div className="row"><button className="quiet" onClick={() => clip(city, item.audio)}>Hear it again</button></div>
    </>
  );
  return (
    <>
      <h1 tabIndex={-1} aria-live="polite">Find <span className="target" lang={hint}>{sound(want)}</span></h1>
      <p className="do" role="status">{wrong >= 0 ? <>That one is <strong lang={hint}>{sound(list[wrong]!)}</strong>. Try another.</> : used.length ? `${list.length - used.length} left to finish the word.` : "Tap the syllables in order to write the word on the sign."}</p>
      <div className="tiles bits">
        {tiles.map((i) => (
          <button key={i} lang={city} disabled={used.includes(i)} className={wrong === i ? "wrong" : ""}
            onClick={() => {
              if (list[i]!.text !== want.text) { onMiss([beatsOf(item.text)[used.length]!.chunk]); return setWrong(i); }
              setWrong(-1); setUsed([...used, i]);
              clip(city, used.length + 1 === list.length ? item.audio : soFarClip(item.text, item.audio, used.length)); // the word grows as you hear it
            }}>{list[i]!.text}</button>
        ))}
      </div>
    </>
  );
}

/** Syllables missed earlier, asked again. One that is missed here comes back at the end. */
export function Practice({ city, hint, units, progress, setSign, onMiss, onRight, next }: { city: City; hint: Hint; units: string[]; progress?: ReactNode; setSign: (w: Writing) => void; onMiss: (u: string[]) => void; onRight: (u: string) => void; next: () => void }) {
  const [queue, setQueue] = useState(units);
  const [at, setAt] = useState(0);
  const slipped = useRef(false);
  const unit = queue[at];
  const left = queue.length - at;
  useLayoutEffect(() => {
    slipped.current = false;
    if (!unit) setSign({ text: units.slice(0, 5).join("  ") });
  }, [at]);
  if (!unit) return (
    <>
      <h1 tabIndex={-1}>That's all of them for now.</h1>
      <p className="lead">They leave this list once you get them right on two separate tries.</p>
      <button className="main" onClick={next}>Back to the street</button>
    </>
  );
  return (
    <>
      {progress}
      <div className="card" key={at}>
        <Check city={city} hint={hint} setSign={setSign} beat={allBeats(city).get(unit)!}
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
  // Signs, endings and doubled letters cannot be said alone, so they are heard in a syllable.
  const alone = (u: string) => kindOf(u) === "letter" && standsAlone(u);
  const example = (u: string) => [...allBeats(city).values()].filter((b) => unitsOf(b.piece).includes(u)).sort((a, b) => a.chunk.length - b.chunk.length)[0]!;
  return (
    <>
      <h1 tabIndex={-1}>You know {all.filter((u) => known.has(u)).length} of {all.length}.</h1>
      <p className="lead">These are all the letters on the signs, labels and boards here. Tap any one to hear it, in a syllable if it has no sound of its own. Green ones you have learned.</p>
      {KINDS.map(([k, name]) => (
        <section className="group" key={k}>
          <h2>{name}</h2>
          <ul className="abc">{all.filter((u) => kindOf(u) === k).map((u) => (
            <li key={u}><button className={known.has(u) ? "known" : ""} onClick={() => clip(city, alone(u) ? clipOf(u) : beatClip(example(u).chunk))}><b lang={city}>{alone(u) ? u : example(u).chunk}</b><small lang={hint}>{alone(u) ? soundOf(u, hint) : said(example(u), hint)}{known.has(u) && <span className="hush">, learned</span>}</small></button></li>
          ))}</ul>
        </section>
      ))}
      <button className="main" onClick={back}>Back to the street</button>
    </>
  );
}
