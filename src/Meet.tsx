import { useEffect, useRef, useState } from "react";
import { WHO, lineFrom, storiesIn, wordsFrom, type Known, type PasserId } from "../content/passers.ts";
import type { PlaceId, Text } from "../content/places.ts";
import type { Profile } from "./App";
import { Phrase, inHint } from "./Chat";
import type { Mood } from "./face.ts";
import { clip, file, finished, hush, say, slower } from "./voice";

const mix = <T,>(a: T[]) => a.map((x) => [Math.random(), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
/** Words from places you have finished here. The ones you missed come first. */
function review(p: Profile, n: number): Known[] {
  const places = (p.done ?? []).filter((d) => d.startsWith(p.city + ":")).map((d) => d.split(":")[1] as PlaceId);
  const missed = (k: Known) => p.past?.[`${p.city}:${k.place}`]?.missed.some((i) => k.audio === `${k.place}/w${i}`) ?? false;
  return mix(wordsFrom(p.city, places)).sort((a, b) => Number(missed(b)) - Number(missed(a))).slice(0, n);
}

type Props = { profile: Profile; who: PasserId; turn: number; here: boolean; setMood: (m: Mood) => void; next: () => void };
/** Someone on the pavement who wants a word. They say hello, you help them or play along, and they walk on. */
export function Meet({ profile, who, turn, here, setMood, next }: Props) {
  const { city } = profile, about = WHO[who];
  const [step, setStep] = useState<"hello" | "task" | "bye">("hello");
  const line = lineFrom(city, who, step === "bye" ? "bye" : "hello"), sound = file(city, `pass/${who}-${step === "bye" ? "bye" : "hello"}`);
  useEffect(() => { if (here && step !== "task") say(sound); }, [here, step]);
  useEffect(() => () => hush(), []);
  const bye = () => { setMood("pleased"); setStep("bye"); };
  if (step === "task") {
    const common = { profile, setMood, next: bye };
    return (
      <div className="card">
        {who === "student" && <Words {...common} count={2} />}
        {who === "cricket" && <Words {...common} count={3} seconds={25} />}
        {who === "auntie" && <List {...common} />}
        {who === "grandpa" && <Story {...common} turn={turn} />}
        <div className="row"><button className="quiet" onClick={next}>Walk on</button></div>
      </div>
    );
  }
  return (
    <>
      <h1 tabIndex={-1}>{step === "bye" ? "You made a friend." : `${about.en} stops you.`}</h1>
      <Phrase line={line} profile={profile} play={() => say(sound)} />
      {step === "bye" ? <button className="main" onClick={next}>Walk on</button> : (
        <>
          <button className="main" onClick={() => { hush(); setStep("task"); }}>{about.go}</button>
          <div className="row"><button className="quiet" onClick={next}>Not now</button></div>
        </>
      )}
    </>
  );
}

type Task = { profile: Profile; setMood: (m: Mood) => void; next: () => void };
/** A word at a time, and what it means. With seconds, against the clock. */
function Words({ profile, setMood, next, count, seconds }: Task & { count: number; seconds?: number }) {
  const [go, setGo] = useState(0); // which attempt
  const deal = () => { const all = review(profile, 99); return all.slice(0, count).map((k, i) => ({ ...k, options: mix([k.word, ...mix(all.filter((_, j) => j !== i)).slice(0, 2).map((o) => o.word)]) })); };
  const [cards, setCards] = useState(deal);
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<Text | null>(null);
  const [late, setLate] = useState(false);
  const card = cards[at]!, right = picked === card.word, last = at + 1 === count;
  const pick = (o: Text) => {
    setPicked(o);
    if (o !== card.word) return setMood("puzzled");
    setMood("pleased"); clip(profile.city, card.audio);
    finished(seconds ? 150 : 500, 500).then((ok) => { if (!ok) return; if (last) return next(); setMood("listening"); setPicked(null); setAt(at + 1); });
  };
  useEffect(() => setMood("listening"), [go]);
  if (late) return (
    <>
      <h1 tabIndex={-1}>Time's up. You read {at} of {count}.</h1>
      <button className="main" onClick={() => { setCards(deal()); setAt(0); setPicked(null); setLate(false); setGo(go + 1); }}>Play again</button>
    </>
  );
  return (
    <>
      {seconds && <div className="clock" key={go} role="timer" aria-label={`${seconds} seconds`}><i style={{ animationDuration: seconds + "s", animationPlayState: last && right ? "paused" : "running" }} onAnimationEnd={() => { hush(); setMood("calm"); setLate(true); }} /></div>}
      <h1 tabIndex={-1}>What does this say?</h1>
      <p className="wordboard" key={at} lang={profile.city}>{card.word[0]}</p>
      <div className="sounds long">{card.options.map((o) => <button key={o[1]} lang={profile.hint} disabled={right} className={picked === o ? (right ? "right" : "wrong") : ""} onClick={() => pick(o)}>{inHint(o, profile)}</button>)}</div>
      <p className="note" role="status">{picked && !right ? "Not that one. Look again." : `${at + 1} of ${count}`}</p>
    </>
  );
}

/** A shopping list to find things on. */
function List({ profile, setMood, next }: Task) {
  const [lines] = useState(() => review(profile, 5));
  const [asks] = useState(() => mix(lines).slice(0, 3));
  const [round, setRound] = useState(0);
  const [found, setFound] = useState<Known[]>([]);
  const [wrong, setWrong] = useState<Known | null>(null);
  const want = asks[Math.min(round, 2)]!;
  useEffect(() => setMood("listening"), []);
  const pick = (k: Known) => {
    clip(profile.city, k.audio);
    if (k !== want) { setMood("puzzled"); return setWrong(k); }
    setMood("pleased"); setWrong(null); setFound([...found, k]); setRound(round + 1);
    if (round === 2) finished().then((ok) => { if (ok) next(); });
  };
  return (
    <>
      <h1 tabIndex={-1} aria-live="polite">Find “<span className="target" lang={profile.hint}>{inHint(want.word, profile)}</span>” on her list.</h1>
      <div className="paper">{lines.map((k) => <button key={k.audio} disabled={found.includes(k) || round > 2} className={wrong === k ? "wrong" : ""} onClick={() => pick(k)}><b lang={profile.city}>{k.word[0]}</b>{found.includes(k) && <small lang={profile.hint}>{inHint(k.word, profile)}</small>}</button>)}</div>
      <p className="note" role="status">{wrong ? <>That line says <b lang={profile.hint}>{inHint(wrong.word, profile)}</b>.</> : `${found.length} of 3 found`}</p>
    </>
  );
}

/** Something true about the place, told by someone who has lived there a long time. */
function Story({ profile, setMood, next, turn }: Task & { turn: number }) {
  const all = storiesIn(profile.city), n = turn % all.length, story = all[n]!;
  const [options] = useState(() => mix([story.line, ...story.not]));
  const [picked, setPicked] = useState<Text | null>(null);
  const right = picked === story.line;
  const top = useRef<HTMLHeadingElement>(null);
  const tell = () => say(file(profile.city, `pass/story-${n}`));
  useEffect(() => { setMood("calm"); tell(); }, []);
  useEffect(() => { if (right) top.current?.focus({ preventScroll: true }); }, [right]);
  if (right) return (
    <>
      <h1 tabIndex={-1} ref={top}>Yes, and it's true.</h1>
      <Phrase line={story.line} profile={profile} play={tell} />
      <button className="main" onClick={next}>Thank him</button>
    </>
  );
  return (
    <>
      <h1 tabIndex={-1}>What did he tell you?</h1>
      <div className="row"><button className="quiet" onClick={tell}>Hear it again</button><button className="quiet" onClick={() => { tell(); slower(); }}>Slower</button></div>
      <div className="sounds long">{options.map((o) => <button key={o[1]} lang={profile.hint} className={picked === o ? "wrong" : ""} onClick={() => { setPicked(o); if (o === story.line) setMood("pleased"); else { setMood("puzzled"); tell(); } }}>{inHint(o, profile)}</button>)}</div>
      <p className="note" role="status">{picked && "Not that. Listen once more."}</p>
    </>
  );
}
