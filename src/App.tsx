import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { CITIES, CITY_IDS } from "../content/cities.ts";
import { PASSERS, someoneStops } from "../content/passers.ts";
import { dayOf, signFor } from "../content/daily.ts";
import { nextErrand } from "../content/errands.ts";
import { STREET, placeIn, type City, type PlaceId } from "../content/places.ts";
import { scriptOf } from "../worker/roman.ts";
import type { Mood } from "./face.ts";
import { Day, Postcard, Run } from "./Extra";
import { Hunt } from "./Hunt";
import { Alphabet, Practice } from "./Learn";
import { Meet } from "./Meet";
import { allBeats, allUnits, shown as shownUnit, unitsOf } from "./letters.ts";
import { Street, type StreetHandle } from "./Street";
import { Aloud, Board, Lesson, Look, Menu, Practise, ReadSign, Talk, Warm, Won, helloOf, metaOf, nameOf, newVisit, type Past, type TripStep, type Visit } from "./Trip";
import { clip, file, finished, hush, mayListen, record, say } from "./voice";
import type { Spot, Writing } from "./world";

type Hint = "en" | "hi";
type Step = "home" | "city" | "level" | "hint" | "letters" | "build" | "order" | "save" | "street" | "alphabet" | "practice" | "hunt" | "meet" | "day" | "errand" | "postcard" | TripStep;
export type Profile = { city: City; hint: Hint; speaks: boolean; name: string; done?: string[]; known?: string[]; weak?: Record<string, number>; past?: Record<string, Past>; found?: Found[]; manual?: boolean; days?: Record<string, number>; errands?: string[] }; // weak: right answers still needed; days: signs of the day and when you read them
/** A real sign you photographed. Only its words are kept, never the photo. */
export type Found = { city: City; lines: string[]; meaning: string };
export type Line = { text: string; roman: string; en: string; hi: string };

const KEY = "swalpa";
const load = (): Profile | null => {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "null"); } catch { return null; }
};
const save = (p: Profile) => { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private mode: works until the tab closes */ } };
/** Someone who can read Hindi can already read Marathi, so for both the only help offered is in English. */
const hindiHelps = (city: City) => scriptOf(CITIES[city].sign.text) !== "deva";
const questionsFor = (city: City): Step[] => (hindiHelps(city) ? ["city", "level", "hint"] : ["city", "level"]);
const AND = new Intl.ListFormat("en");

export default function App() {
  const [profile, setProfile] = useState<Profile>(() => load() ?? { city: "ml", hint: "en", speaks: true, name: "" });
  const [step, setStep] = useState<Step>(() => (load()?.name ? "street" : "home"));
  const [built, setBuilt] = useState(0);
  const [served, setServed] = useState(false);
  const [mood, setMood] = useState<Mood>("calm");
  const [visit, setVisit] = useState<Visit>(() => newVisit(STREET[profile.city][0]!, profile.city, new Set()));
  const [here, setHere] = useState<PlaceId>(STREET[profile.city][0]!); // where you are standing on the street
  const [met, setMet] = useState(false); // the person who stopped you has reached you
  const [stand, setStand] = useState<{ place: PlaceId; spot: Spot } | null>(null); // where an errand has taken you
  const [redraw, setRedraw] = useState(0);
  const [plain, setPlain] = useState(false); // this device can't draw the street
  const stageBox = useRef<HTMLDivElement>(null);
  const street = useRef<StreetHandle>(null);
  const strip = useRef<HTMLUListElement>(null);
  const [stage, setStage] = useState<ReactNode>(null); // the close-up that replaces the street scene
  const [writing, setWriting] = useState<Writing | null>(null);
  const panel = useRef<HTMLElement>(null);
  const c = CITIES[profile.city];
  const set = (p: Partial<Profile>) => setProfile((old) => ({ ...old, ...p }));

  // The first demo teaches the letters of its own sign, so those count as known.
  const known = new Set([...unitsOf(c.sign.text), ...c.letters.map((l) => l.glyph), ...(profile.known ?? [])]);
  const keep = (change: (old: Profile) => Partial<Profile>) => setProfile((old) => { const p = { ...old, ...change(old) }; save(p); return p; });
  const learned = (units: string[]) => keep((old) => ({ known: [...new Set([...(old.known ?? []), ...units])] }));
  // A missed letter has to be answered right on two later occasions before it stops coming back.
  const miss = (units: string[]) => keep((old) => ({ weak: { ...old.weak, ...Object.fromEntries(units.map((u) => [u, 2])) } }));
  const gotIt = (u: string) => keep((old) => { const { [u]: n = 0, ...weak } = old.weak ?? {}; return { weak: n > 1 ? { ...weak, [u]: n - 1 } : weak }; });
  const weakIn = Object.keys(profile.weak ?? {}).filter((u) => allBeats(profile.city).has(u));
  const [slips, setSlips] = useState<number[]>([]); // labels missed on this visit
  const enter = (place: PlaceId) => {
    const v = newVisit(place, profile.city, known, weakIn, profile.past?.[`${profile.city}:${place}`]);
    setHere(place); setSlips([]);
    go(v.warm.length ? "warm" : v.learn ? "learn" : "read", v);
  };

  // Each step is a history entry, so the phone's back gesture works.
  const show = (s: Step, v?: Visit) => {
    if (v) setVisit(v);
    setStage(null); setWriting(null); setStand(null); setMet(false); setMood(s === "won" ? "pleased" : "calm"); hush();
    if (s === "letters" || s === "build") setBuilt(0);
    if (s !== "save" && s !== "won") setServed(false);
    setStep(s);
    window.scrollTo({ top: 0 });
  };
  const go = (s: Step, v = visit) => { history.pushState({ step: s, visit: v }, ""); show(s, v); };
  useEffect(() => {
    history.replaceState({ step, visit }, "");
    const back = (e: PopStateEvent) => { show(e.state?.step ?? "home", e.state?.visit); };
    addEventListener("popstate", back);
    return () => removeEventListener("popstate", back);
  }, []);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    panel.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [step]);

  const speak = (id: string) => say(file(profile.city, id));
  const making = step === "letters" || step === "build";
  const done = built === c.letters.length;
  const partial = c.letters.slice(0, built).map((l) => l.glyph).join("");
  const questions = questionsFor(profile.city), q = questions.indexOf(step);
  const away = ["warm", "learn", "read", "more", "look", "aloud", "board", "menu", "chat", "talk", "won", "meet"].includes(step);
  const closeUp = ["look", "aloud", "board"].includes(step) || (["hunt", "day", "errand", "postcard"].includes(step) && !!stage);
  const lesson = ["warm", "practice", "learn", "more", "menu"].includes(step); // letters are painted on the shop's own board
  const spot: Spot = stand ? stand.spot : step === "meet" ? "meet" : lesson ? "board" : making || step === "read" ? "sign" : away || step === "order" || step === "save" ? "counter" : "street";
  const place = stand ? stand.place : away ? visit.place : spot === "street" || step === "practice" ? here : STREET[profile.city][0]!; // the opening demo is the first place on the street
  const board = placeIn(profile.city, place).sign;
  const sign = lesson ? { en: "", ...writing } : making ? { text: partial, en: done ? undefined : "", lit: done } : spot === "sign" || step === "errand" ? { en: "" } : {}; // no English while you are reading
  useEffect(() => { // keep the place you are walking to in view, but never slide the names away under the mouse
    const box = strip.current, card = box?.children[STREET[profile.city].indexOf(here)] as HTMLElement | undefined;
    if (box && card && !box.matches(":hover")) box.scrollTo({ left: card.offsetLeft - (box.clientWidth - card.offsetWidth) / 2, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [here, step]);
  const finishedHere = (profile.done ?? []).filter((d) => d.startsWith(profile.city + ":")).map((d) => d.split(":")[1] as PlaceId);
  const errand = nextErrand(profile.city, finishedHere, profile.errands ?? []), today = dayOf(), daily = `${profile.city}:${signFor(today).id}`;
  const visits = Object.entries(profile.past ?? {}).reduce((n, [id, p]) => n + (id.startsWith(profile.city + ":") ? p.visits : 0), 0); // in this city
  const turn = Math.floor(visits / 2), who = PASSERS[turn % PASSERS.length]!;
  const finish = (said: number[]) => {
    const id = `${profile.city}:${visit.place}`;
    keep((old) => ({ done: [...new Set([...(old.done ?? []), id])], past: { ...old.past, [id]: { visits: (old.past?.[id]?.visits ?? 0) + 1, said, missed: slips } } }));
    go("won");
  };
  const trip = { profile, visit, setStage };

  return (
    <Hands value={{ auto: !profile.manual, setAuto: (yes) => keep(() => ({ manual: !yes })) }}>
    <div className={`app s-${step}`}>
      <Street key={profile.city + redraw} ref={street} city={profile.city} spot={spot} place={place} mood={mood} served={served} walking={step === "street"} ambling={step === "home"} guest={step === "meet" ? who : null} decked={finishedHere} onMet={() => setMet(true)} sign={sign} room={stageBox}
        label={spot === "street" ? `A street in ${c.city}` : `${nameOf(profile.city, place)} in ${c.city}`} onMove={setHere} onEnter={enter} onFail={() => setPlain(true)} onLost={() => setRedraw((n) => n + 1)} />
      <header>
        <button className="brand" onClick={() => go("home")} aria-label="Swalpa, go to start">Swalpa</button>
        {step === "street" && <button className="quiet" onClick={() => go("city")}>Change city</button>}
        {!["home", "street"].includes(step) && <button className="quiet" onClick={() => history.back()}>Back</button>}
      </header>
      <main>
        <div ref={stageBox} className={`stage ${closeUp ? "closeUp" : ""}`}>
          {closeUp ? stage : plain && <p className="plain" lang={profile.city}>{making ? partial : lesson && writing ? writing.text : board[0]}</p>}
          {step === "home" && !plain && <button className="hear" onClick={() => clip(profile.city, `${street.current!.nearest()}/sign`)}>Hear this sign</button>}
        </div>
        <section className="panel" ref={panel} key={step + visit.place}>
          {step === "home" && (
            <>
              <h1 tabIndex={-1}>You speak it. Now learn to read it.</h1>
              <p className="lead">Shop signs, bus boards, price lists. Practise the ones you meet every day in {AND.format(CITY_IDS.map((id) => CITIES[id].city))}.</p>
              <button className="main" onClick={() => go("city")}>Read your first sign</button>
              <p className="small">Takes about two minutes. No account needed.</p>
            </>
          )}

          {q >= 0 && <p className="count">Question {q + 1} of {questions.length}</p>}
          {step === "city" && (
            <Choice title="Which city are you in?" value={profile.city} pick={(city) => { set({ city, ...(hindiHelps(city) ? {} : { hint: "en" }) }); setHere(STREET[city][0]!); }} next={() => go("level")}
              options={CITY_IDS.map((id) => [id, CITIES[id].city, CITIES[id].language])} />
          )}
          {step === "level" && (
            <Choice title={`How much ${c.language} do you know?`} value={profile.speaks ? "some" : "none"} pick={(v) => set({ speaks: v === "some" })} next={() => go(hindiHelps(profile.city) ? "hint" : "letters")}
              options={[["some", "I speak or follow it, but can't read it", "Script comes first, with hints one tap away"], ["none", "I'm new to it", "We will also show how every line sounds"]]} />
          )}
          {step === "hint" && (
            <Choice title="Which language should we explain in?" value={profile.hint} pick={(hint) => set({ hint })} next={() => go("letters")}
              options={[["en", "English", "Tea, coffee, less sugar"], ["hi", "हिन्दी", "चाय, कॉफ़ी, चीनी कम"]]} />
          )}

          {step === "letters" && <Letters key={profile.city} city={profile.city} hint={profile.hint} next={() => go("build")} />}
          {step === "build" && <Build key={profile.city} city={profile.city} hint={profile.hint} built={built} setBuilt={setBuilt} next={() => { go("order"); finished(900).then((ok) => { if (ok) speak("greeting"); }); }} />}

          {step === "order" && (
            <Order city={profile.city} profile={profile} served={served}
              say={async (id) => { await clip(profile.city, "p-" + id); }}
              reply={() => { setServed(true); setMood("pleased"); speak("reply"); }} again={() => speak("greeting")} next={() => go("save")} />
          )}

          {step === "save" && (
            <form onSubmit={(e) => {
              e.preventDefault();
              const name = String(new FormData(e.currentTarget).get("name")).trim().slice(0, 40);
              if (!name) return;
              const p = { ...profile, name };
              setProfile(p);
              save(p);
              go("street");
            }}>
              <h1 tabIndex={-1}>You read a sign and placed an order.</h1>
              <p className="lead">Next come shelves, bus boards and notices. What should we call you?</p>
              <label htmlFor="name">Your name</label>
              <input id="name" name="name" autoComplete="given-name" maxLength={40} required defaultValue={profile.name} />
              <button className="main">Save and continue</button>
              <p className="small">Saved on this device only. No email or password.</p>
            </form>
          )}

          {step === "street" && (
            <>
              <div className="hello">
                <h1 tabIndex={-1}>Hello, {profile.name}. Where to?</h1>
                <button className="quiet" onClick={() => go("alphabet")}>Your letters: {allUnits(profile.city).filter((u) => known.has(u)).length} of {allUnits(profile.city).length}</button>
                {weakIn.length > 0 && <button className="quiet" onClick={() => go("practice")}>Practise {weakIn.length === 1 ? "the one" : weakIn.length} you missed</button>}
                <button className="quiet" onClick={() => go("hunt")}>Read a real sign</button>
                {finishedHere.length > 0 && !plain && <button className="quiet" onClick={() => go("postcard")}>Your postcard</button>}
              </div>
              {(profile.days?.[daily] !== today || (errand && finishedHere.length > 0)) && <div className="today">
                {profile.days?.[daily] !== today && <button className="offer" onClick={() => go("day")}><b>Sign of the day</b><small>One new sign, under a minute</small></button>}
                {errand && finishedHere.length > 0 && <button className="offer" onClick={() => (errand.missing ? enter(errand.missing) : go("errand"))}><b lang={profile.hint}>{profile.hint === "hi" ? errand.errand.hi : errand.errand.en}</b><small>{errand.missing ? `Errand. First visit: ${nameOf(profile.city, errand.missing)}` : `Errand, ${errand.errand.stops.length} stops`}</small></button>}
              </div>}
              <ul className="shops" ref={strip} onWheel={(e) => { if (!e.deltaX) e.currentTarget.scrollLeft += e.deltaY; }}>
                {STREET[profile.city].map(metaOf).map((m) => {
                  const id = `${profile.city}:${m.id}`, seen = profile.done?.includes(id), n = profile.past?.[id]?.visits ?? 1;
                  return <li key={m.id}><button className={m.id === here ? "at" : ""} aria-current={m.id === here || undefined} onPointerEnter={(e) => e.pointerType === "mouse" && setHere(m.id)} onFocus={(e) => e.currentTarget.matches(":focus-visible") && setHere(m.id)} onClick={() => enter(m.id)}><b lang={profile.city}>{placeIn(profile.city, m.id).sign[0]}</b><small>{nameOf(profile.city, m.id)}{seen && <span className="seen"> {n > 1 ? `${n} visits` : "Visited"}</span>}</small></button></li>;
                })}
              </ul>
            </>
          )}
          {step === "alphabet" && <Alphabet city={profile.city} hint={profile.hint} known={known} back={() => go("street")} />}
          {step === "hunt" && <Hunt profile={profile} known={known} setStage={setStage} next={() => go("street")}
            onFound={(f) => keep((old) => ({ found: [f, ...(old.found ?? []).filter((o) => o.lines.join() !== f.lines.join())].slice(0, 20) }))} />}
          {step === "day" && <Day profile={profile} setStage={setStage} onRead={(id, day) => keep((old) => ({ days: { ...old.days, [`${old.city}:${id}`]: day } }))} next={() => go("street")} />}
          {step === "errand" && <Run profile={profile} errand={errand && !errand.missing ? errand.errand : null} from={here} stand={(place, spot) => { setStand({ place, spot }); setHere(place); }} setStage={setStage} setMood={setMood}
            onDone={(id) => keep((old) => ({ errands: [...new Set([...(old.errands ?? []), `${old.city}:${id}`])] }))} card={plain ? undefined : () => go("postcard")} next={() => go("street")} />}
          {step === "postcard" && <Postcard profile={profile} street={street} done={finishedHere} setStage={setStage} next={() => go("street")} />}
          {step === "practice" && <Practice city={profile.city} hint={profile.hint} units={weakIn} setSign={setWriting} onMiss={miss} onRight={gotIt} next={() => go("street")} />}
          {step === "warm" && <Warm {...trip} setSign={setWriting} onMiss={miss} onRight={gotIt} next={() => go(visit.learn ? "learn" : "read")} />}
          {step === "learn" && <Lesson {...trip} setSign={setWriting} step="learn" known={known} onKnown={learned} onMiss={miss} next={() => go("read")} />}
          {step === "read" && <ReadSign {...trip} next={() => go(visit.words.length ? "more" : "look")} />}
          {step === "more" && <Lesson {...trip} setSign={setWriting} step="more" known={known} onKnown={learned} onMiss={miss} next={() => go("look")} />}
          {step === "look" && <Look {...trip} onSlip={(i) => setSlips((s) => [...new Set([...s, i])])} next={() => go("aloud")} />}
          {step === "aloud" && <Aloud {...trip} next={() => go("board")} />}
          {step === "board" && <Board {...trip} known={known} learn={() => go("menu")} next={() => go("chat")} />}
          {step === "menu" && <Menu {...trip} setSign={setWriting} known={known} onKnown={learned} onMiss={miss} next={() => history.back()} />}
          {step === "chat" && <Practise {...trip} setMood={setMood} next={() => { go("talk"); speak(`${visit.place}/${helloOf(visit)}`); }} />}
          {step === "talk" && <Talk profile={profile} visit={visit} serve={() => setServed(true)} setMood={setMood} leave={finish} />}
          {step === "won" && <Won profile={profile} visit={visit} weak={weakIn} slips={slips} known={known} learn={() => go("menu")} again={() => enter(visit.place)} leave={() => go(someoneStops(visits) ? "meet" : "street")} />}
          {step === "meet" && <Meet profile={profile} who={who} turn={Math.floor(turn / PASSERS.length)} here={met || plain} setMood={setMood} next={() => go("street")} />}
        </section>
      </main>
    </div>
    </Hands>
  );
}

function Choice<T extends string>({ title, options, value, pick, next }: { title: string; options: [T, string, string][]; value: T; pick: (v: T) => void; next: () => void }) {
  return (
    <form onSubmit={(e) => { e.preventDefault(); next(); }}>
      <fieldset>
        <legend><h1 tabIndex={-1}>{title}</h1></legend>
        {options.map(([v, name, note]) => (
          <label className="option" key={v}>
            <input type="radio" name="choice" checked={value === v} onChange={() => pick(v)} />
            <span><strong>{name}</strong><small>{note}</small></span>
          </label>
        ))}
      </fieldset>
      <button className="main">Continue</button>
    </form>
  );
}

function Letters({ city, hint, next }: { city: City; hint: Hint; next: () => void }) {
  const c = CITIES[city];
  const [heard, setHeard] = useState<string[]>([]);
  const all = heard.length === c.letters.length;
  return (
    <>
      <h1 tabIndex={-1}>This sign has {c.letters.length} syllables.</h1>
      <p className="do">Tap each one to hear it.</p>
      <div className="letters" style={{ gridTemplateColumns: "repeat(2, 1fr)" }}>
        {c.letters.map((l) => (
          <button key={l.id} className={heard.includes(l.id) ? "heard" : ""} onClick={() => { clip(city, "l-" + l.id); setHeard((h) => (h.includes(l.id) ? h : [...h, l.id])); }}>
            <b lang={city}>{l.glyph}</b>
            <span><strong>{hint === "hi" ? <span lang="hi">{l.hi}</span> : l.roman}</strong><small>{l.en}</small></span>
          </button>
        ))}
      </div>
      <button className="main" disabled={!all} onClick={next}>{all ? "Put the sign together" : `${c.letters.length - heard.length} left to hear`}</button>
    </>
  );
}

function Build({ city, hint, built, setBuilt, next }: { city: City; hint: Hint; built: number; setBuilt: (n: number) => void; next: () => void }) {
  const c = CITIES[city];
  const [tiles] = useState(() => [...c.letters, c.extra].sort((a, b) => a.roman.localeCompare(b.roman) || 0).reverse());
  const [wrong, setWrong] = useState("");
  const [missed, setMissed] = useState<(typeof c.letters)[number] | null>(null);
  const name = (l: (typeof c.letters)[number]) => <strong lang={hint}>{hint === "hi" ? l.hi : l.roman}</strong>;
  const want = c.letters[built];
  return (
    <>
      <h1 tabIndex={-1} aria-live="polite">{want ? <>Find <span className="target" lang={hint}>{hint === "hi" ? want.hi : want.roman}</span></> : `You just read “${c.sign.en.toLowerCase()}”.`}</h1>
      <p className="do" role="status">
        {want ? (missed ? <>That one is {name(missed)}. Try another.</> : "Tap it to paint it on the sign.") : <><span lang={city}>{c.sign.text}</span> is <strong lang={hint}>{hint === "hi" ? c.sign.hi : c.sign.roman}</strong>. The shop is open.</>}
      </p>
      {want ? (
        <div className="tiles" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
          {tiles.map((l) => {
            const used = c.letters.slice(0, built).includes(l);
            return (
              <button key={l.id} lang={city} disabled={used} className={wrong === l.id ? "wrong" : ""} aria-label={l.roman} onAnimationEnd={() => setWrong("")}
                onClick={() => {
                  clip(city, "l-" + l.id);
                  if (l !== want) { setMissed(l); return setWrong(l.id); }
                  setMissed(null);
                  setWrong("");
                  setBuilt(built + 1);
                  if (built + 1 === c.letters.length) finished(300).then((ok) => { if (ok) clip(city, "sign"); });
                }}>{l.glyph}</button>
            );
          })}
        </div>
      ) : (
        <button className="main" onClick={next}>Go in</button>
      )}
    </>
  );
}

// While practising, people who follow the language get the script alone first.
export function Caption({ line, profile, who, reading }: { line: Line; profile: Profile; who?: string; reading?: boolean }) {
  const [hidden, setHidden] = useState(!!reading && profile.speaks);
  return (
    <div className="caption">
      {who && <small>{who}</small>}
      <b lang={profile.city}>{line.text}</b>
      {!profile.speaks && <span>{line.roman}</span>}
      {hidden ? <button className="quiet" onClick={() => setHidden(false)}>Show meaning</button> : <span className="meaning" lang={profile.hint}>{line[profile.hint]}</span>}
    </div>
  );
}

function Order({ city, profile, served, say, reply, again, next }: { city: City; profile: Profile; served: boolean; say: (id: string) => Promise<void>; reply: () => void; again: () => void; next: () => void }) {
  const c = CITIES[city];
  const [chosen, setChosen] = useState("");
  return (
    <>
      <h1 tabIndex={-1}>{served ? "That worked." : "What will you say?"}</h1>
      <div className="line"><Caption line={served ? c.demoReply : c.greeting} profile={profile} who="Shopkeeper" /><button className="quiet" onClick={served ? reply : again}>Hear again</button></div>
      {served ? <button className="main" onClick={next}>Continue</button> : (
        <div className="phrases">
          {c.phrases.map((p) => (
            <button key={p.id} disabled={!!chosen} className={chosen === p.id ? "chosen" : ""} onClick={async () => { setChosen(p.id); say(p.id); if ((await finished(500, 1200)) && p.id === "one") reply(); else setChosen(""); }}>
              <Caption line={p} profile={profile} />
            </button>
          ))}
          <p className="small">Tap any line to hear it. Order one {c.shop.item} to go on.</p>
        </div>
      )}
    </>
  );
}

export const PROBLEM: Record<string, string> = {
  offline: "We couldn't reach the shopkeeper. Please try again in a moment.",
  busy: "That didn't go through. Please try once more.",
  limit: "Today's free conversations are used up. They come back tomorrow.",
  mic: "Your microphone is off. Allow it in your browser, or type instead.",
};

/** Whether the microphone opens by itself when it is your turn to speak. */
const Hands = createContext({ auto: true, setAuto: (_: boolean) => {} });

/** turn: a new number is a new turn to speak. Below zero it waits to be tapped. */
export function Mic({ label, busy, turn = 0, onOpen, onIdle, onAudio, onFail }: { label: string; busy: boolean; turn?: number; onOpen?: () => void; onIdle?: () => void; onAudio: (b: Blob) => void; onFail: () => void }) {
  const { auto, setAuto } = useContext(Hands);
  const [state, setState] = useState<"off" | "on" | "heard">("off");
  const on = state !== "off";
  const now = useRef({ auto, busy, onAudio, onIdle }); now.current = { auto, busy, onAudio, onIdle }; // a recording outlives the render it began in
  const stop = useRef<null | (() => Promise<Blob>)>(null);
  const since = useRef(0);
  const starting = useRef(false);
  const plan = useRef(0); // goes up when an earlier start is no longer wanted
  const take = () => { plan.current++; const s = stop.current; stop.current = null; setState("off"); return s?.(); };
  const end = async () => {
    const b = await take();
    if (b?.size && Date.now() - since.current > 350) now.current.onAudio(b);
  };
  const begin = async () => {
    if (starting.current || stop.current || now.current.busy) return;
    starting.current = true;
    const mine = ++plan.current;
    try {
      const s = await record((why) => {
        if (why === "voice") setState((was) => (was === "on" ? "heard" : was));
        else if (why === "cut") { take(); if (now.current.auto) listen(); }
        else if (why === "limit" || (why === "done" && now.current.auto)) end();
        else if (why === "nobody" && now.current.auto) { take(); now.current.onIdle?.(); }
      });
      if (mine !== plan.current) s();
      else { stop.current = s; since.current = Date.now(); setState("on"); onOpen?.(); }
    } catch { if (mine === plan.current) onFail(); }
    starting.current = false;
  };
  const listen = async () => { // once it is quiet, and only if that never brings up a permission question
    const mine = ++plan.current;
    if (!(await mayListen())) return;
    while (!(await finished(400))) if (mine !== plan.current) return;
    if (mine === plan.current) begin();
  };
  useEffect(() => { if (auto && turn >= 0) listen(); return () => { take(); }; }, [turn, auto]);
  // Tap to start, tap to stop: easier than holding, and works with a keyboard.
  return (<>
    <button className={`mic ${on ? "on" : ""}`} disabled={busy} aria-pressed={on} onClick={() => (on ? end() : begin())}>
      <span className="icons" aria-hidden="true">
        <svg viewBox="0 0 24 24" className={on ? "" : "shown"}><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" /><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3" fill="none" stroke="currentColor" strokeWidth="2.500" strokeLinecap="round" /></svg>
        <svg viewBox="0 0 24 24" className={on ? "shown" : ""}><rect x="6" y="6" width="12" height="12" rx="2.500" fill="currentColor" /></svg>
      </span>
      {busy ? "Listening back…" : !on ? label : !auto ? "Tap when you finish" : state === "heard" ? "Listening. Tap to finish" : "Listening. Go ahead"}
    </button>
    <label className="auto"><input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} />Start and stop listening for me</label>
  </>);
}
