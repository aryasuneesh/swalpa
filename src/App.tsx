import { useEffect, useRef, useState, type ReactNode } from "react";
import ml from "../content/ml.json";
import kn from "../content/kn.json";
import Scene from "./Scene";
import { ask, clip, play, record, type Reply } from "./voice";

const CITIES = { ml, kn };
type City = keyof typeof CITIES;
type Hint = "en" | "hi";
type Step = "home" | "city" | "level" | "hint" | "letters" | "build" | "order" | "save" | "street" | "read" | "talk";
type Profile = { city: City; hint: Hint; speaks: boolean; name: string };
type Line = { text: string; roman: string; en: string; hi: string };

const KEY = "swalpa";
const load = (): Profile | null => {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "null"); } catch { return null; }
};
const QUESTIONS: Step[] = ["city", "level", "hint"];

export default function App() {
  const [profile, setProfile] = useState<Profile>(() => load() ?? { city: "ml", hint: "en", speaks: false, name: "" });
  const [step, setStep] = useState<Step>(() => (load()?.name ? "street" : "home"));
  const [built, setBuilt] = useState(0);
  const [served, setServed] = useState(false);
  const [talking, setTalking] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const c = CITIES[profile.city];
  const set = (p: Partial<Profile>) => setProfile((old) => ({ ...old, ...p }));

  // Each step is a history entry, so the phone's back gesture works.
  const show = (s: Step) => {
    if (s === "letters" || s === "build") setBuilt(0);
    if (s !== "save") setServed(false);
    setStep(s);
    window.scrollTo({ top: 0 });
  };
  const go = (s: Step) => { history.pushState({ step: s }, ""); show(s); };
  useEffect(() => {
    history.replaceState({ step }, "");
    const back = (e: PopStateEvent) => show(e.state?.step ?? "home");
    addEventListener("popstate", back);
    return () => removeEventListener("popstate", back);
  }, []);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    panel.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [step]);

  const speak = async (id: string) => { setTalking(true); await clip(profile.city, id); setTimeout(() => setTalking(false), 1500); };
  // On the landing page the shop alternates between the cities until someone starts.
  const [hero, setHero] = useState<City>(profile.city);
  useEffect(() => {
    if (step !== "home" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setHero((h) => (h === "ml" ? "kn" : "ml")), 5000);
    return () => clearInterval(t);
  }, [step, hero]);
  const shown = step === "home" ? hero : profile.city;
  const making = step === "letters" || step === "build";
  const done = built === c.letters.length;
  const partial = c.letters.slice(0, built).map((l) => l.glyph.replace("◌", "")).join("");
  const q = QUESTIONS.indexOf(step);

  return (
    <div className={`app s-${step}`}>
      <header>
        <button className="brand" onClick={() => go("home")} aria-label="Swalpa, go to start">Swalpa</button>
        {step === "street" && <button className="quiet" onClick={() => go("city")}>Change city</button>}
        {!["home", "street"].includes(step) && <button className="quiet" onClick={() => history.back()}>Back</button>}
      </header>
      <main>
        <div className="stage">
          {(["ml", "kn"] as const).map((k) => {
            const x = CITIES[k];
            return (
              <Scene key={k} city={k} current={k === shown} sign={making ? (k === shown ? partial : "") : x.sign.text} en={making && !done ? "" : x.sign.en.toUpperCase()} lit={!making || done}
                open={(!making || done) && step !== "read"} served={served} talking={talking} label={`A ${x.shop.name} in ${x.city}`} />
            );
          })}
          {step === "home" && <button className="hear" onClick={() => { clip(shown, "sign"); setHero(shown); }}>Hear this sign</button>}
        </div>
        <section className="panel" ref={panel} key={step}>
          {step === "home" && (
            <>
              <h1 tabIndex={-1}>New city. New script. Start with one sign.</h1>
              <p className="lead">Learn to read what is on the street and talk to the people behind the counter, one shop at a time.</p>
              <button className="main" onClick={() => go("city")}>Read your first sign</button>
              <p className="small">Takes about two minutes. No account needed.</p>
            </>
          )}

          {q >= 0 && <p className="count">Question {q + 1} of 3</p>}
          {step === "city" && (
            <Choice title="Where are you moving?" value={profile.city} pick={(city) => set({ city })} next={() => go("level")}
              options={[["ml", "Kochi", "Malayalam"], ["kn", "Bengaluru", "Kannada"]]} />
          )}
          {step === "level" && (
            <Choice title={`How much ${c.language} do you know?`} value={profile.speaks ? "some" : "none"} pick={(v) => set({ speaks: v === "some" })} next={() => go("hint")}
              options={[["none", "None yet", "We will show how every line sounds"], ["some", "I follow it, but can't read it", "We will keep the spelling hints hidden"]]} />
          )}
          {step === "hint" && (
            <Choice title="Which language should we explain in?" value={profile.hint} pick={(hint) => set({ hint })} next={() => go("letters")}
              options={[["en", "English", "Tea, coffee, less sugar"], ["hi", "हिन्दी", "चाय, कॉफ़ी, चीनी कम"]]} />
          )}

          {step === "letters" && <Letters key={profile.city} city={profile.city} hint={profile.hint} next={() => go("build")} />}
          {step === "build" && <Build key={profile.city} city={profile.city} hint={profile.hint} built={built} setBuilt={setBuilt} next={() => { go("order"); speak("greeting"); }} />}

          {step === "order" && (
            <Order city={profile.city} profile={profile} served={served}
              say={async (id) => { await clip(profile.city, "p-" + id); }}
              reply={() => { setServed(true); speak("reply"); }} again={() => speak("greeting")} next={() => go("save")} />
          )}

          {step === "save" && (
            <form onSubmit={(e) => {
              e.preventDefault();
              const name = String(new FormData(e.currentTarget).get("name")).trim().slice(0, 40);
              if (!name) return;
              const p = { ...profile, name };
              setProfile(p);
              try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private mode: works until the tab closes */ }
              go("street");
            }}>
              <h1 tabIndex={-1}>You read a sign and placed an order.</h1>
              <p className="lead">Next, do it with your own voice. What should we call you?</p>
              <label htmlFor="name">Your name</label>
              <input id="name" name="name" autoComplete="given-name" maxLength={40} required defaultValue={profile.name} />
              <button className="main">Save and continue</button>
              <p className="small">Saved on this device only. No email or password.</p>
            </form>
          )}

          {step === "street" && (
            <>
              <h1 tabIndex={-1}>Hello, {profile.name}. Where to?</h1>
              <ul className="shops">
                <li><button onClick={() => go("read")}><b lang={profile.city}>{c.sign.text}</b><span><strong>{c.sign.en} shop</strong><small>Read the sign, then order aloud</small></span></button></li>
                {["Auto stand", "Fruit stall", "Medical shop"].map((s) => <li key={s} className="closed"><span><strong>{s}</strong><small>Not open yet</small></span></li>)}
              </ul>
              {!c.checked && <p className="small">{c.language} lines are waiting for a check by a native speaker.</p>}
            </>
          )}
          {step === "read" && <ReadSign city={profile.city} next={() => { go("talk"); speak("greeting"); }} />}
          {step === "talk" && <Talk key={profile.city} profile={profile} serve={() => setServed(true)} setTalking={setTalking} leave={() => go("street")} />}
        </section>
      </main>
    </div>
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
      <h1 tabIndex={-1}>This sign needs {c.letters.length} pieces.</h1>
      <p className="lead">Tap each one to hear it.</p>
      <div className="letters" style={{ gridTemplateColumns: `repeat(${c.letters.length === 3 ? 3 : 2}, 1fr)` }}>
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
  const [tiles] = useState(() => [...c.letters].sort((a, b) => a.roman.localeCompare(b.roman) || 0).reverse());
  const [wrong, setWrong] = useState("");
  const [missed, setMissed] = useState<(typeof c.letters)[number] | null>(null);
  const name = (l: (typeof c.letters)[number]) => <strong lang={hint}>{hint === "hi" ? l.hi : l.roman}</strong>;
  const want = c.letters[built];
  const attaches = want?.glyph.startsWith("◌");
  return (
    <>
      <h1 tabIndex={-1}>{want ? "Now paint the sign." : `You just read “${c.sign.en.toLowerCase()}”.`}</h1>
      <p className="lead" aria-live="polite">
        {want ? <>{missed && <>That one is {name(missed)}. </>}Find {name(want)}{attaches ? ". It joins the letter before it." : "."}</> : <><span lang={city}>{c.sign.text}</span> is <strong lang={hint}>{hint === "hi" ? c.sign.hi : c.sign.roman}</strong>. The shop is open.</>}
      </p>
      {want ? (
        <div className="tiles" style={{ gridTemplateColumns: `repeat(${c.letters.length === 3 ? 3 : 2}, 1fr)` }}>
          {tiles.map((l) => {
            const used = c.letters.indexOf(l) < built;
            return (
              <button key={l.id} lang={city} disabled={used} className={wrong === l.id ? "wrong" : ""} aria-label={l.roman} onAnimationEnd={() => setWrong("")}
                onClick={() => {
                  clip(city, "l-" + l.id);
                  if (l !== want) { setMissed(l); return setWrong(l.id); }
                  setMissed(null);
                  setWrong("");
                  setBuilt(built + 1);
                  if (built + 1 === c.letters.length) setTimeout(() => clip(city, "sign"), 700);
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

function Caption({ line, profile, who }: { line: Line; profile: Profile; who?: string }) {
  return (
    <div className="caption">
      {who && <small>{who}</small>}
      <b lang={profile.city}>{line.text}</b>
      {!profile.speaks && <span>{line.roman}</span>}
      <span className="meaning" lang={profile.hint}>{line[profile.hint]}</span>
    </div>
  );
}

function Order({ city, profile, served, say, reply, again, next }: { city: City; profile: Profile; served: boolean; say: (id: string) => Promise<void>; reply: () => void; again: () => void; next: () => void }) {
  const c = CITIES[city];
  const [chosen, setChosen] = useState("");
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <>
      <h1 tabIndex={-1}>{served ? "That worked." : "What will you say?"}</h1>
      <div className="line"><Caption line={served ? c.demoReply : c.greeting} profile={profile} who="Shopkeeper" /><button className="quiet" onClick={served ? reply : again}>Hear again</button></div>
      {served ? <button className="main" onClick={next}>Continue</button> : (
        <div className="phrases">
          {c.phrases.map((p) => (
            <button key={p.id} disabled={!!chosen} className={chosen === p.id ? "chosen" : ""} onClick={() => { setChosen(p.id); say(p.id); timer.current = window.setTimeout(() => { if (p.id === "one") reply(); else setChosen(""); }, 1900); }}>
              <Caption line={p} profile={profile} />
            </button>
          ))}
          <p className="small">Tap any line to hear it. Order one {c.shop.item} to go on.</p>
        </div>
      )}
    </>
  );
}

const PROBLEM: Record<string, string> = {
  offline: "We couldn't reach the shopkeeper. Please try again in a moment.",
  busy: "That didn't go through. Please try once more.",
  limit: "Today's free conversations are used up. They come back tomorrow.",
  mic: "Your microphone is off. Allow it in your browser, or type instead.",
};

function Mic({ label, busy, onAudio, onFail }: { label: string; busy: boolean; onAudio: (b: Blob) => void; onFail: () => void }) {
  const [on, setOn] = useState(false);
  const stop = useRef<null | (() => Promise<Blob>)>(null);
  const since = useRef(0);
  const starting = useRef(false);
  const end = async () => {
    const s = stop.current;
    if (!s) return;
    stop.current = null;
    setOn(false);
    const b = await s();
    if (Date.now() - since.current > 350 && b.size) onAudio(b);
  };
  const begin = async () => {
    if (starting.current || busy) return;
    starting.current = true;
    since.current = Date.now();
    try { stop.current = await record(end); since.current = Date.now(); setOn(true); } catch { onFail(); }
    starting.current = false;
  };
  useEffect(() => () => { stop.current?.(); stop.current = null; }, []);
  // Tap to start, tap to stop: easier than holding, and works with a keyboard.
  return (
    <button className={`mic ${on ? "on" : ""}`} disabled={busy} aria-pressed={on} onClick={() => (on ? end() : begin())}>
      <span className="icons" aria-hidden="true">
        <svg viewBox="0 0 24 24" className={on ? "" : "shown"}><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" /><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3" fill="none" stroke="currentColor" strokeWidth="2.500" strokeLinecap="round" /></svg>
        <svg viewBox="0 0 24 24" className={on ? "shown" : ""}><rect x="6" y="6" width="12" height="12" rx="2.500" fill="currentColor" /></svg>
      </span>
      {busy ? "Listening back…" : on ? "Tap when you finish" : label}
    </button>
  );
}

function ReadSign({ city, next }: { city: City; next: () => void }) {
  const c = CITIES[city];
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<ReactNode>(null);
  const check = async (audio: Blob) => {
    setBusy(true); setNote(null);
    const r = await ask("/read", { city }, audio);
    setBusy(false);
    if (r.error) setNote(PROBLEM[r.error] ?? PROBLEM.busy);
    else if (r.ok) next();
    else setNote(r.heard ? <>We heard <b lang={city}>{r.heard}</b>. Listen once, then try again.</> : "We didn't hear anything. Try a little closer to the phone.");
  };
  return (
    <>
      <h1 tabIndex={-1}>Read the sign aloud to open the shop.</h1>
      <p className="lead">Look for the letters you know.</p>
      <Mic label="Start reading" busy={busy} onAudio={check} onFail={() => setNote(PROBLEM.mic)} />
      <p className="note" role="status">{note}</p>
      <div className="row"><button className="quiet" onClick={() => clip(city, "sign")}>Hear it first</button><button className="quiet" onClick={next}>Skip for now</button></div>
      <p className="small">Your recording is sent to Sarvam AI to be understood. We don't keep it.</p>
    </>
  );
}

function Talk({ profile, serve, setTalking, leave }: { profile: Profile; serve: () => void; setTalking: (b: boolean) => void; leave: () => void }) {
  const c = CITIES[profile.city];
  const [line, setLine] = useState<Line>(c.greeting);
  const [heard, setHeard] = useState("");
  const [done, setDone] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [typing, setTyping] = useState(false);
  const last = useRef("");
  const history = useRef([{ role: "assistant", content: c.greeting.text }]);
  const finished = done.length === c.phrases.length;

  const turn = async (input: Blob | string) => {
    setBusy(true); setNote("");
    const text = typeof input === "string";
    const r: Reply = await ask("/turn", { city: profile.city, hint: profile.hint, history: JSON.stringify(history.current.slice(-6)), ...(text && { text: input }) }, text ? undefined : input);
    setBusy(false);
    if (r.error) return setNote(PROBLEM[r.error] ?? PROBLEM.busy!);
    if (r.silent || !r.line) return setNote("We didn't hear anything. Try a little closer to the phone.");
    history.current.push({ role: "user", content: r.heard! }, { role: "assistant", content: r.line.text });
    setHeard(r.heard!);
    setLine({ text: r.line.text, roman: r.line.roman, en: r.line.meaning, hi: r.line.meaning });
    setDone((d) => [...new Set([...d, ...r.line!.done])]);
    if (r.line.done.includes("one")) serve();
    last.current = "data:audio/mpeg;base64," + r.audio;
    setTalking(true); play(last.current); setTimeout(() => setTalking(false), 2200);
  };

  return (
    <>
      <h1 tabIndex={-1} className="hush">{c.sign.en} shop conversation</h1>
      <div className="line" aria-live="polite"><Caption line={line} profile={profile} who="Shopkeeper" /><button className="quiet" onClick={() => (last.current ? play(last.current) : clip(profile.city, "greeting"))}>Hear again</button></div>
      {heard && <p className="heardYou">You said <b lang={profile.city}>{heard}</b></p>}
      <div className="ask"><h2>Say these to the shopkeeper</h2><p>{done.length} of {c.phrases.length}</p></div>
      <ul className="goals">
        {c.phrases.map((p) => (
          <li key={p.id} className={done.includes(p.id) ? "done" : ""}>
            <button onClick={() => clip(profile.city, "p-" + p.id)}><span><strong lang={profile.hint}>{p[profile.hint]}</strong><i aria-hidden="true" />{done.includes(p.id) && <span className="hush">, said</span>}<small lang={profile.speaks ? profile.city : undefined}>{profile.speaks ? p.text : p.roman}</small></span>
              <em><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /><path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>Hear it</em></button>
          </li>
        ))}
      </ul>
      {finished ? <button className="main" onClick={leave}>All done. Back to the street</button> : typing ? (
        <form className="type" onSubmit={(e) => { e.preventDefault(); const f = e.currentTarget; const t = String(new FormData(f).get("t")).trim(); if (t) { f.reset(); turn(t); } }}>
          <label htmlFor="t" className="hush">What you want to say</label><input id="t" name="t" maxLength={200} autoComplete="off" placeholder={c.phrases[0]!.roman} /><button className="main" disabled={busy}>{busy ? "Sending…" : "Say it"}</button>
        </form>
      ) : <Mic label="Start speaking" busy={busy} onAudio={turn} onFail={() => { setNote(PROBLEM.mic!); setTyping(true); }} />}
      <p className="note" role="status">{note}</p>
      {!finished && <div className="row"><button className="quiet" onClick={() => setTyping(!typing)}>{typing ? "Use my voice" : "Type instead"}</button></div>}
    </>
  );
}
