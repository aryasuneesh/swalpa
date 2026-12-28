import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Text } from "../content/places.ts";
import { talksIn, type Exchange } from "../content/talks.ts";
import { roman } from "../worker/roman.ts";
import type { Profile } from "./App";
import type { Mood } from "./face.ts";
import { metaOf, type Visit } from "./Trip";
import { clip, file, hush, say, slower } from "./voice";

const mix = <T,>(a: T[]) => a.map((x) => [Math.random(), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
export const inHint = (t: Text, p: Profile) => (p.hint === "hi" ? t[2] : t[1]);
export const Speaker = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /><path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>;

/** A phrase you can hear: how it is written, how it sounds and what it means. */
export function Phrase({ line, profile, play }: { line: Text; profile: Profile; play: () => void }) {
  return <button className="phrase" onClick={play}><span><b lang={profile.city}>{line[0]}</b><small>{roman(line[0])}</small><span lang={profile.hint}>{inHint(line, profile)}</span></span><em><Speaker /><span className="hush">Hear it</span></em></button>;
}

/** Listen first, then answer: every exchange is heard and understood before it has to be used with the shopkeeper. */
export function Chat({ profile, visit, progress, setMood, next }: { profile: Profile; visit: Visit; progress: ReactNode; setMood: (m: Mood) => void; next: () => void }) {
  const [all] = useState(() => talksIn(profile.city, visit.place));
  const [at, setAt] = useState(0);
  return (
    <>
      {progress}
      <div className="card" key={at}>
        <Round profile={profile} talk={all[at]!} all={all} who={metaOf(visit.place).who.toLowerCase()} setMood={setMood} last={at + 1 === all.length} next={() => (at + 1 < all.length ? setAt(at + 1) : next())} />
      </div>
      <div className="row"><span className="quiet still">{at + 1} of {all.length}</span><button className="quiet" onClick={next}>Skip to the conversation</button></div>
    </>
  );
}

function Round({ profile, talk, all, who, setMood, last, next }: { profile: Profile; talk: Exchange; all: Exchange[]; who: string; setMood: (m: Mood) => void; last: boolean; next: () => void }) {
  const { city } = profile, them = talk.who === "them", [first, yes, no] = talk.lines;
  const [answer] = useState(() => 1 + Math.floor(Math.random() * 2)); // the reply you hear, or the one you are asked to give
  const [step, setStep] = useState<"ask" | "listen" | "reply" | "both">(them ? "listen" : "ask");
  const [wrong, setWrong] = useState<Text | null>(null);
  const heard = them ? 0 : answer; // which line the person says
  const theirs = talk.lines[heard]!;
  // Wrong meanings come from other things the same person says here.
  const [meanings] = useState(() => mix([theirs, ...(them ? [] : [talk.lines[3 - answer]!]), ...mix(all.filter((t) => t !== talk && t.who === "them").map((t) => t.lines[0]))].slice(0, 3)));
  const [replies] = useState(() => mix([yes, no]));
  const alive = useRef(true);
  const listen = () => say(file(city, `${talk.audio}-${heard}`));
  const mine = (i: number) => () => clip(city, `${talk.audio}-${i}`);
  useEffect(() => { alive.current = true; setMood("calm"); if (them) listen(); else mine(0)(); return () => { alive.current = false; hush(); }; }, []);
  const right = (then: "reply" | "both") => { setWrong(null); setMood("pleased"); setStep(then); };

  if (step === "ask") return (
    <>
      <h1 tabIndex={-1}>Ask the {who} this.</h1>
      <p className="do">Listen, then say it aloud yourself.</p>
      <Phrase line={first} profile={profile} play={mine(0)} />
      <button className="main" onClick={() => { setStep("listen"); listen(); }}>Hear the answer</button>
    </>
  );
  if (step === "listen") return (
    <>
      <h1 tabIndex={-1}>{them ? `What is the ${who} saying?` : `What does the ${who} answer?`}</h1>
      <div className="row"><button className="quiet" onClick={listen}>Hear it again</button><button className="quiet" onClick={() => { listen(); slower(); }}>Slower</button></div>
      <div className="sounds long">{meanings.map((m) => (
        <button key={m[1]} lang={profile.hint} className={wrong === m ? "wrong" : ""} onClick={() => { if (m === theirs) return right(them ? "reply" : "both"); setWrong(m); setMood("calm"); listen(); }}>{inHint(m, profile)}</button>
      ))}</div>
      <p className="note" role="status">{wrong && "Not that one. Listen once more."}</p>
    </>
  );
  const want = talk.lines[answer]!;
  if (step === "reply") return (
    <>
      <h1 tabIndex={-1}>How do you say “<span lang={profile.hint}>{inHint(want, profile)}</span>”?</h1>
      <Phrase line={first} profile={profile} play={listen} />
      <div className="sounds long">{replies.map((r) => (
        <button key={r[0]} className={wrong === r ? "wrong" : ""} onClick={() => { mine(talk.lines.indexOf(r))(); if (r === want) return right("both"); setWrong(r); }}><b lang={city}>{r[0]}</b><small>{roman(r[0])}</small></button>
      ))}</div>
      <p className="note" role="status">{wrong && <>That says “<span lang={profile.hint}>{inHint(wrong, profile)}</span>”. Try the other one.</>}</p>
    </>
  );
  return (
    <>
      <h1 tabIndex={-1}>{them ? "You can answer either way." : "You may hear either answer."}</h1>
      <Phrase line={first} profile={profile} play={them ? listen : mine(0)} />
      <div className="either">{[1, 2].map((i) => <Phrase key={i} line={talk.lines[i]!} profile={profile} play={them ? mine(i) : () => say(file(city, `${talk.audio}-${i}`))} />)}</div>
      <button className="main" onClick={next}>{last ? "Start the conversation" : "Next"}</button>
    </>
  );
}
