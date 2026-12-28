import { useEffect, useRef, useState, type ReactNode } from "react";
import { META, PLACES, placeIn, type City, type PlaceId, type Text } from "../content/places.ts";
import { pieces, roman } from "../worker/roman.ts";
import { CITIES } from "../content/cities.ts";
import { Caption, Mic, PROBLEM, type Line, type Profile } from "./App";
import { LIVE, talksIn } from "../content/talks.ts";
import { Chat, Phrase, Speaker } from "./Chat";
import { Good } from "./Goods";
import { Learn, Practice } from "./Learn";
import { deva, plan, soFarClip, unread } from "./letters.ts";
import type { Mood } from "./face.ts";
import { finished as soundOver, ask, clip, file, hush, say, type Reply } from "./voice";
import type { Writing } from "./world";

// One visit: letters missed before, letters of the sign, sign, letters of the labels, shelf, two labels aloud, board, listening and answering, conversation.
export const TRIP = ["warm", "learn", "read", "more", "look", "aloud", "board", "chat", "talk"] as const;
export type TripStep = (typeof TRIP)[number] | "menu" | "won"; // menu: the rest of the letters in the place, whenever you ask for them
export type Visit = { place: PlaceId; shelf: number[]; order: number[]; learn: boolean; words: { i: number; units: string[] }[]; warm: string[]; past: Past | null };
/** What the person behind the counter remembers: visits, things you said (0 to 2) and labels you missed (0 to 5). */
export type Past = { visits: number; said: number[]; missed: number[] };
const shuffle = (n: number) => {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; }
  return a;
};
export const newVisit = (place: PlaceId, city: City, known: Set<string>, weak: string[] = [], past: Past | null = null): Visit => {
  const { asks, aloud, sign, words } = plan(city, place, (u) => known.has(u), past?.missed);
  return { warm: weak.slice(0, 3), past, place, shelf: shuffle(6), order: [...asks, ...aloud], learn: !past || sign.length > 0, words };
};
// A first visit always walks through the whole sign. After that, lessons drop out once their syllables are known.
const stepsOf = (v: Visit) => TRIP.filter((t) => (t !== "warm" || v.warm.length > 0) && (t !== "learn" || v.learn) && (t !== "more" || v.words.length > 0));
/** The last order is only mentioned if you made it. */
export const helloOf = (v: Visit) => (v.past?.said.includes(0) ? "back" : "greet");
export const metaOf = (id: PlaceId) => META.find((m) => m.id === id)!;
export const nameOf = (city: City, id: PlaceId) => PLACES[city][id]?.called ?? metaOf(id).en;
const meant = (t: Text, p: Profile) => <span lang={p.hint}>{p.hint === "hi" ? t[2] : t[1]}</span>;
const lineOf = (t: Text): Line => ({ text: t[0], roman: roman(t[0]), en: t[1], hi: t[2] });

type Sign = { setSign: (w: Writing) => void };
type Props = { profile: Profile; visit: Visit; next: () => void; setStage: (n: ReactNode) => void };

function Progress({ step, visit }: { step: (typeof TRIP)[number]; visit: Visit }) {
  const steps = stepsOf(visit), n = steps.indexOf(step) + 1;
  return <div className="progress"><p>Step {n} of {steps.length}</p><span aria-hidden="true">{steps.map((t, i) => <i key={t} className={i < n ? "on" : ""} />)}</span></div>;
}

// The word split into the pieces a reader sounds out.
const saidAs = (p: { said: string; sound: string }, hint: Profile["hint"]) => (hint === "hi" ? deva(p.said) : p.sound);

function Pieces({ text, audio, city, hint }: { text: string; audio: string; city: Profile["city"]; hint: Profile["hint"] }) {
  return <ul className="pieces">{pieces(text).map((p, i) => <li key={i}><button onClick={() => clip(city, soFarClip(text, audio, i))}><b lang={city}>{p.text}</b><small lang={hint}>{saidAs(p, hint)}</small></button></li>)}</ul>;
}

/** Lettering you can sound out: point at a piece, or tap it, to see and hear it. Pieces already heard keep their sound showing. */
function Bits({ text, audio, city, hint }: { text: string; audio: string; city: Profile["city"]; hint: Profile["hint"] }) {
  const [heard, setHeard] = useState<number[]>([]);
  const hear = (i: number) => { clip(city, soFarClip(text, audio, i)); setHeard((h) => [...new Set([...h, i])]); };
  let n = 0;
  return (
    <span className="bits">{text.split(/\s+/).map((word, w) => (
      <span key={w}>{pieces(word).map((p) => {
        const i = n++;
        return <button key={i} className={heard.includes(i) ? "heard" : ""} onPointerEnter={(e) => { if (e.pointerType === "mouse") hear(i); }} onClick={() => hear(i)}><b lang={city}>{p.text}</b><small lang={hint}>{saidAs(p, hint)}</small></button>;
      })}</span>
    ))}</span>
  );
}
const SoundOut = ({ on, set, back }: { on: boolean; set: (on: boolean) => void; back: string }) => <button className="quiet" aria-pressed={on} onClick={() => set(!on)}>{on ? back : "Sound it out"}</button>;

function SayIt({ text, audio, word, profile, visit, label, onRight, skip }: { text: string; audio: string; word: string; profile: Profile; visit: Visit; label: string; onRight: () => void; skip: () => void }) {
  const [busy, setBusy] = useState(false);
  const [split, setSplit] = useState(false);
  const [tries, setTries] = useState(0);
  const [note, setNote] = useState<ReactNode>(null);
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const check = async (rec: Blob) => {
    setBusy(true); setNote(null);
    const r = await ask("/read", { city: profile.city, place: visit.place, word }, rec);
    if (!alive.current) return;
    setBusy(false);
    if (r.error) setNote(PROBLEM[r.error] ?? PROBLEM.busy);
    else if (r.ok) onRight();
    else if (r.heard) { setNote(<>We heard <b lang={profile.city}>{r.heard}</b>. Try it piece by piece.</>); setSplit(true); setTries(tries + 1); }
    else setNote("We didn't hear anything. Try again, a little closer to the microphone.");
  };
  return (
    <>
      {split && <Pieces text={text} audio={audio} city={profile.city} hint={profile.hint} />}
      <Mic label={label} busy={busy} turn={tries < 3 ? tries : -1} onAudio={check} onFail={() => setNote(PROBLEM.mic)} />
      <p className="note" role="status">{note}</p>
      <div className="row">
        <button className="quiet" aria-expanded={split} onClick={() => setSplit(!split)}>{split ? "Hide the pieces" : "Break it up"}</button>
        <button className="quiet" onClick={() => clip(profile.city, audio)}>Hear it</button>
        <button className="quiet" onClick={skip}>Skip</button>
      </div>
    </>
  );
}

/** The letters needed for the sign, or for the labels you will be asked to find. */
export function Lesson({ profile, visit, next, setSign, step, known, onKnown, onMiss }: Omit<Props, "setStage"> & Sign & { known: Set<string>; step: "learn" | "more"; onKnown: (u: string[]) => void; onMiss: (u: string[]) => void }) {
  const p = placeIn(profile.city, visit.place);
  const item = (t: Text, audio: string) => ({ text: t[0], audio: `${visit.place}/${audio}`, meaning: profile.hint === "hi" ? t[2] : t[1] });
  const items = step === "learn" ? [item(p.sign, "sign")] : visit.words.map((w) => item(p.words[w.i]!, "w" + w.i));
  return <Learn city={profile.city} hint={profile.hint} items={items} known={known} every={step === "learn"} progress={<Progress step={step} visit={visit} />} setSign={setSign} onKnown={onKnown} onMiss={onMiss} next={next} />;
}

/** Every line in the place that still has a syllable you haven't learned. */
export function Menu({ profile, visit, next, setSign, known, onKnown, onMiss }: Omit<Props, "setStage"> & Sign & { known: Set<string>; onKnown: (u: string[]) => void; onMiss: (u: string[]) => void }) {
  const [items] = useState(() => unread(profile.city, visit.place, (u) => known.has(u)).map(({ line, audio }) => ({ text: line[0], audio, meaning: profile.hint === "hi" ? line[2] : line[1] })));
  useEffect(() => { if (!items.length) next(); }, []);
  if (!items.length) return null;
  return <Learn city={profile.city} hint={profile.hint} items={items} known={known} every={false} leave setSign={setSign} onKnown={onKnown} onMiss={onMiss} next={next}
    progress={null} />;
}
/** Offers that lesson, and is gone once there is nothing left to learn. */
function MenuOffer({ profile, visit, known, learn, label }: { profile: Profile; visit: Visit; known: Set<string>; learn: () => void; label: string }) {
  const left = unread(profile.city, visit.place, (u) => known.has(u)).length;
  return left ? <button className="offer" onClick={learn}><b>{label}</b><small>{left === 1 ? "1 line has" : `${left} lines have`} letters you haven't learned yet</small></button> : null;
}

export function Practise({ profile, visit, next, setMood }: Omit<Props, "setStage"> & { setMood: (m: Mood) => void }) {
  return <Chat profile={profile} visit={visit} progress={<Progress step="chat" visit={visit} />} setMood={setMood} next={next} />;
}

export function Warm({ profile, visit, next, setSign, onMiss, onRight }: Omit<Props, "setStage"> & Sign & { onMiss: (u: string[]) => void; onRight: (u: string) => void }) {
  return <Practice city={profile.city} hint={profile.hint} units={visit.warm} progress={<Progress step="warm" visit={visit} />} setSign={setSign} onMiss={onMiss} onRight={onRight} next={next} />;
}

export function ReadSign({ profile, visit, next }: Omit<Props, "setStage">) {
  const p = placeIn(profile.city, visit.place);
  return (
    <>
      <Progress step="read" visit={visit} />
      <h1 tabIndex={-1}>Read the sign aloud.</h1>
      <p className="do">Stuck? Break it into pieces.</p>
      <SayIt text={p.sign[0]} audio={`${visit.place}/sign`} word="sign" profile={profile} visit={visit} label="Start reading" onRight={next} skip={next} />
      <p className="small">Your recording is sent to Sarvam AI to be understood. We don't keep it.</p>
    </>
  );
}

const HOW = "Point at any letter, or tap it, to hear how it is said.";
const Label = ({ text, city }: { text: string; city: Profile["city"] }) => <b lang={city}>{text}</b>;

/** The labels in a place, as things on a shelf. Open ones show what they mean. */
export function Shelf({ city, hint, place, order, open, wrong, onPick, onShaken }: { city: City; hint: Profile["hint"]; place: PlaceId; order: number[]; open: number[]; wrong: number; onPick: (i: number) => void; onShaken?: () => void }) {
  const meta = metaOf(place), p = placeIn(city, place), sign = meta.form === "plate" || meta.form === "route";
  return (
    <div className={`shelf f-${meta.form}`} role="group" aria-label={`Labels on ${meta.shelf}`}>
      {order.map((i) => (
        <button key={i} className={`item ${open.includes(i) && wrong !== i ? "open" : ""} ${wrong === i ? "wrong" : ""}`} onAnimationEnd={onShaken} onClick={() => onPick(i)}>
          {!sign && <svg viewBox="0 0 44 66" aria-hidden="true"><Good form={meta.form} i={i} /></svg>}
          <span className="label"><Label text={p.words[i]![0]} city={city} />{open.includes(i) && <small lang={hint}>{hint === "hi" ? p.words[i]![2] : p.words[i]![1]}</small>}</span>
        </button>
      ))}
    </div>
  );
}

export function Look({ profile, visit, next, setStage, onSlip }: Props & { onSlip: (i: number) => void }) {
  const { city } = profile;
  const p = placeIn(city, visit.place);
  const meta = metaOf(visit.place);
  const asks = visit.order.slice(0, 3);
  const [round, setRound] = useState(0);
  const [open, setOpen] = useState<number[]>([]);
  const [wrong, setWrong] = useState(-1);
  const [sounding, setSounding] = useState(false);
  const [note, setNote] = useState<ReactNode>(null);
  const want = asks[round];
  const pick = (i: number) => {
    clip(city, `${visit.place}/w${i}`);
    const w = p.words[i]!;
    if (want === undefined || i === want) setOpen((o) => [...new Set([...o, i])]);
    if (want === undefined) return;
    if (i !== want) { onSlip(want); setWrong(i); return setNote(<>That one says <strong>{meant(w, profile)}</strong>. Keep looking.</>); }
    setWrong(-1); setNote(<>Yes, that says <strong>{meant(w, profile)}</strong>.</>); setRound(round + 1);
  };
  useEffect(() => {
    setStage(sounding ? (
      <div className={`shelf f-${meta.form}`} role="group" aria-label={`Labels on ${meta.shelf}`}>
        {visit.shelf.map((i) => <div key={i} className="item"><Bits text={p.words[i]![0]} audio={`${visit.place}/w${i}`} city={city} hint={profile.hint} /></div>)}
      </div>
    ) : <Shelf city={city} hint={profile.hint} place={visit.place} order={visit.shelf} open={open} wrong={wrong} onPick={pick} onShaken={() => setWrong(-1)} />);
  }, [open, wrong, round, sounding]);
  const w = want === undefined ? null : p.words[want]!;
  return (
    <>
      <Progress step="look" visit={visit} />
      <h1 tabIndex={-1}>{w ? <>Find “{meant(w, profile)}”.</> : "You found all three."}</h1>
      <p className="do">{sounding ? HOW : w ? `${visit.past?.missed.includes(want!) ? "You missed this one last time. " : ""}Read ${meta.shelf} and tap the right one.` : "Tap any other label to see what it says."}</p>
      <p className="note" role="status">{note}</p>
      {w ? (
        <div className="row"><span className="quiet still">{round + 1} of 3</span><button className="quiet" onClick={() => clip(city, `${visit.place}/w${want}`)}>Hear the word</button><SoundOut on={sounding} set={setSounding} back="Back to choosing" /></div>
      ) : <button className="main" onClick={next}>Now read two aloud</button>}
    </>
  );
}

export function Aloud({ profile, visit, next, setStage }: Props) {
  const { city } = profile;
  const p = placeIn(city, visit.place);
  const meta = metaOf(visit.place);
  const picks = visit.order.slice(3, 5);
  const [at, setAt] = useState(0);
  const [right, setRight] = useState(false);
  const i = picks[at]!;
  const w = p.words[i]!;
  useEffect(() => {
    const sign = meta.form === "plate" || meta.form === "route";
    setStage(
      <div className={`close f-${meta.form}`} key={i}>
        {!sign && <svg viewBox="0 0 44 66" aria-hidden="true"><Good form={meta.form} i={i} /></svg>}
        <span className="label"><Label text={w[0]} city={city} /></span>
      </div>,
    );
  }, [i]);
  const forward = () => { if (at === 1) return next(); setAt(1); setRight(false); };
  return (
    <>
      <Progress step="aloud" visit={visit} />
      <h1 tabIndex={-1}>{right ? "You read it." : "Read this one aloud."}</h1>
      {right ? (
        <>
          <p className="lead"><span lang={city}>{w[0]}</span> means <strong>{meant(w, profile)}</strong>.</p>
          <button className="main" onClick={forward}>{at === 0 ? "One more" : "Go to the board"}</button>
        </>
      ) : (
        <>
          <p className="do">Label {at + 1} of 2. Take it slowly.</p>
          <SayIt key={i} text={w[0]} audio={`${visit.place}/w${i}`} word={`w${i}`} profile={profile} visit={visit} label="Start reading" onRight={() => { clip(city, `${visit.place}/w${i}`); setRight(true); }} skip={() => setRight(true)} />
        </>
      )}
    </>
  );
}

export function Board({ profile, visit, next, setStage, known, learn }: Props & { known: Set<string>; learn: () => void }) {
  const { city } = profile;
  const p = placeIn(city, visit.place);
  const meta = metaOf(visit.place);
  const [round, setRound] = useState(0);
  const [open, setOpen] = useState<number[]>([]);
  const [note, setNote] = useState<ReactNode>(null);
  const [sounding, setSounding] = useState(false);
  const q = p.asks[round];
  const pick = (i: number) => {
    clip(city, `${visit.place}/b${i}`);
    setOpen((o) => [...new Set([...o, i])]);
    if (!q) return;
    const says = <strong>{meant(p.board[i]!, profile)}</strong>;
    if (i !== q[0]) return setNote(<>That line says {says}. Try another.</>);
    setNote(<>Right. It says {says}.</>); setRound(round + 1);
  };
  useEffect(() => {
    setStage(
      <div className="notice" role="group" aria-label={meta.board}>
        <p lang={city}>{p.sign[0]}</p>
        {p.board.map((b, i) => sounding ? (
          <div key={i} className="entry"><Bits text={b[0]} audio={`${visit.place}/b${i}`} city={city} hint={profile.hint} />{p.prices?.[i] && <em>{p.prices[i]}</em>}</div>
        ) : (
          <button key={i} className={`entry ${open.includes(i) ? "open" : ""}`} onClick={() => pick(i)}>
            <span><Label text={b[0]} city={city} />{open.includes(i) && <small>{meant(b, profile)}</small>}</span>{p.prices?.[i] && <em>{p.prices[i]}</em>}
          </button>
        ))}
      </div>,
    );
  }, [open, round, sounding]);
  return (
    <>
      <Progress step="board" visit={visit} />
      <h1 tabIndex={-1} lang={q ? profile.hint : "en"}>{q ? (profile.hint === "hi" ? q[2] : q[1]) : "You can use this board."}</h1>
      <p className="do">{sounding ? HOW : q ? "Which line on the board helps you? Tap it." : "Tap any line you haven't read yet, or carry on."}</p>
      <p className="note" role="status">{note}</p>
      {!q && <button className="main" onClick={next}>Practise what people say here</button>}
      <MenuOffer profile={profile} visit={visit} known={known} learn={learn} label="Learn to read these first" />
      <div className="row"><SoundOut on={sounding} set={setSounding} back={q ? "Back to choosing" : "Hide the sounds"} /></div>
    </>
  );
}

export function Talk({ profile, visit, serve, setMood, leave }: { profile: Profile; visit: Visit; serve: () => void; setMood: (m: Mood) => void; leave: (said: number[]) => void }) {
  const { city } = profile;
  const p = placeIn(city, visit.place);
  const meta = metaOf(visit.place);
  const { past } = visit;
  const hello = helloOf(visit) === "back" ? p.back : p.greet;
  const [line, setLine] = useState<Line>(lineOf(hello));
  const [heard, setHeard] = useState("");
  const [done, setDone] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [typing, setTyping] = useState(false);
  const last = useRef("");
  const alive = useRef(true);
  useEffect(() => { alive.current = true; if (hello === p.back) setMood("pleased"); return () => { alive.current = false; }; }, []);
  const history = useRef([{ role: "assistant", content: hello[0] }]);
  const [asked, setAsked] = useState<number>(); // the question you were just asked, as a place in goals
  const goals = [...p.goals.map((line, i) => ({ line, audio: `${visit.place}/g${i}`, talk: undefined })), ...talksIn(city, visit.place).slice(0, LIVE).map((t) => ({ line: t.lines[0], audio: `${t.audio}-0`, talk: t.who === "them" ? t : undefined }))];
  const question = asked === undefined ? undefined : goals[asked]!.talk;
  const finished = done.length === goals.length;
  const bye = () => leave(done.map((d) => Number(d[1])));

  const before = useRef<() => void>(undefined); // puts everything back as it was before your last words
  const turn = async (input: Blob | string) => {
    setBusy(true); setNote(""); setMood("thinking");
    const text = typeof input === "string";
    const r: Reply = await ask("/turn", { city, place: visit.place, hint: profile.hint, history: JSON.stringify(history.current.slice(-12)), done: done.map((d) => d[1]).join(), ...(asked !== undefined && { asked: String(asked) }), ...(past && { back: "1", said: past.said.join(), missed: past.missed.join() }), ...(text && { text: input }) }, text ? undefined : input);
    if (!alive.current) return;
    setBusy(false);
    if (r.error) { setMood("calm"); return setNote(PROBLEM[r.error] ?? PROBLEM.busy!); }
    setMood(r.silent || !r.line || r.lost ? "puzzled" : r.line.done.some((d) => !done.includes(d)) ? "pleased" : "calm");
    if (r.silent || !r.line) return setNote("We didn't hear anything. Try again, a little closer to the microphone.");
    const was = [...history.current], sound = last.current;
    before.current = () => { history.current = was; last.current = sound; setLine(line); setAsked(asked); setDone(done); setHeard(""); setMood("calm"); hush(); setNote("Taken back. Say it again, or type it."); };
    history.current.push({ role: "user", content: r.heard! }, { role: "assistant", content: r.line.text });
    setHeard(r.heard!);
    setLine({ text: r.line.text, roman: r.line.roman, en: r.line.meaning, hi: r.line.meaning });
    setAsked(r.line.asked);
    setDone((d) => [...new Set([...d, ...r.line!.done])]);
    if (r.line.done.includes("g0")) serve();
    last.current = "data:audio/mpeg;base64," + r.audio;
    if (await soundOver(0)) say(last.current); // let a phrase you tapped while waiting end first
  };

  return (
    <>
      <h1 tabIndex={-1} className="hush">Conversation with the {meta.who.toLowerCase()}</h1>
      <Progress step="talk" visit={visit} />
      {heard && <p className="heardYou">You said <b lang={city}>{heard}</b> <button className="quiet" disabled={busy} onClick={() => before.current?.()}>That's not what I said</button></p>}
      <div className="line" aria-live="polite"><Caption key={line.text} line={line} profile={profile} who={hello === p.back ? `${meta.who}, who remembers you` : meta.who} reading /><button className="quiet" onClick={() => say(last.current || file(city, `${visit.place}/${helloOf(visit)}`))}>Hear again</button></div>
      {question && <div className="either answer"><h2>You can answer</h2>{[1, 2].map((i) => <Phrase key={question.audio + i} line={question.lines[i]!} profile={profile} play={() => clip(city, `${question.audio}-${i}`)} />)}</div>}
      <div className="ask"><h2>{question ? "More to say" : `Say these to the ${meta.who.toLowerCase()}`}</h2><p>{done.length} of {goals.length}</p></div>
      <ul className="goals">
        {goals.map(({ line: g, audio, talk }, i) => talk ? null : (
          <li key={i} className={done.includes("g" + i) ? "done" : ""}>
            <button onClick={() => clip(city, audio)}>
              <span><strong>{meant(g, profile)}</strong><i aria-hidden="true" />{done.includes("g" + i) && <span className="hush">, said</span>}<small lang={profile.speaks ? city : undefined}>{profile.speaks ? g[0] : roman(g[0])}</small></span>
              <em><Speaker />Hear it</em>
            </button>
          </li>
        ))}
        {goals.some((g) => g.talk) && <li className="theirs"><p>{(() => { const q = goals.flatMap((g, i) => (g.talk ? [i] : [])), n = q.filter((i) => done.includes("g" + i)).length; return n === q.length ? `You answered all ${n} questions.` : `The ${meta.who.toLowerCase()} will also ask you ${q.length} questions. You have answered ${n}.`; })()}</p></li>}
      </ul>
      {finished ? <button className="main" onClick={bye}>Finish</button> : typing ? (
        <form className="type" onSubmit={(e) => { e.preventDefault(); const f = e.currentTarget; const t = String(new FormData(f).get("t")).trim(); if (t) { f.reset(); turn(t); } }}>
          <label htmlFor="t" className="hush">What you want to say</label><input id="t" name="t" maxLength={200} autoComplete="off" placeholder={roman(p.goals[0]![0])} /><button className="main" disabled={busy}>{busy ? "Sending…" : "Say it"}</button>
        </form>
      ) : <Mic label="Start speaking" busy={busy} turn={history.current.length} onOpen={() => setMood("listening")} onIdle={() => setMood("calm")} onAudio={turn} onFail={() => { setNote(PROBLEM.mic!); setTyping(true); }} />}
      <p className="note" role="status">{note}</p>
      {!finished && <div className="row"><button className="quiet" onClick={() => setTyping(!typing)}>{typing ? "Use my voice" : "Type instead"}</button><button className="quiet" onClick={bye}>Finish here</button></div>}
    </>
  );
}

export function Won({ profile, visit, weak, slips, again, leave, known, learn }: { known: Set<string>; learn: () => void; profile: Profile; visit: Visit; weak: string[]; slips: number[]; again: () => void; leave: () => void }) {
  const p = placeIn(profile.city, visit.place);
  return (
    <>
      <h1 tabIndex={-1}>Words from this visit</h1>
      <p className="lead">You will see them on real signs in {CITIES[profile.city].city}. Tap one to hear it.</p>
      {(weak.length > 0 || slips.length > 0) && <p className="later">Coming back next time: {[...weak.slice(0, 3), ...slips.map((i) => p.words[i]![0])].map((t, i) => <span key={t}>{i > 0 && ", "}<b lang={profile.city}>{t}</b></span>)}</p>}
      <ul className="words">
        {[p.sign, ...p.words].map((w, i) => <li key={i}><button onClick={() => clip(profile.city, `${visit.place}/${i ? "w" + (i - 1) : "sign"}`)}><b lang={profile.city}>{w[0]}</b><small>{meant(w, profile)}</small></button></li>)}
      </ul>
      <MenuOffer profile={profile} visit={visit} known={known} learn={learn} label="Learn the rest of this place" />
      <button className="main" onClick={leave}>Back to the street</button>
      <div className="row"><button className="quiet" onClick={again}>Practise again</button></div>
    </>
  );
}
