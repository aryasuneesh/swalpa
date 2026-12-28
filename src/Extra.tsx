import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { CITIES } from "../content/cities.ts";
import { DAYS, dayOf, daySign, signFor, type DayId } from "../content/daily.ts";
import type { Errand } from "../content/errands.ts";
import { STREET, placeIn, type City, type PlaceId } from "../content/places.ts";
import { pieces } from "../worker/roman.ts";
import type { Profile } from "./App";
import { inHint } from "./Chat";
import type { Mood } from "./face.ts";
import { deva, soFarClip } from "./letters.ts";
import type { StreetHandle } from "./Street";
import { Shelf, metaOf, nameOf } from "./Trip";
import { clip, finished, hush } from "./voice";
import type { Spot } from "./world";

const mix = <T,>(a: T[]) => a.map((x) => [Math.random(), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
/** Moves the reader's place to the new heading whenever the card changes. */
function useHeading(on: unknown) {
  const h = useRef<HTMLHeadingElement>(null), first = useRef(true);
  useEffect(() => { if (first.current) first.current = false; else { h.current?.focus({ preventScroll: true }); scrollTo({ top: 0 }); } }, [on]);
  return h;
}

/* ---------- a sign a day ---------- */
const red = "#c4281c";
const Barred = ({ children }: { children: ReactNode }) => <g transform="translate(336 52)"><circle r="31" fill="#fff" stroke={red} strokeWidth="7" />{children}<path d="M-21-21 21 21" stroke={red} strokeWidth="7" /></g>;
/** Where the sign hangs. What it is about only shows once you have read it. */
function Scene({ id, told }: { id: DayId; told: boolean }) {
  const outside = id === "parking" || id === "dog", inside = id === "exit" || id === "quiet" || id === "smoking";
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {outside && <>
        <path fill="#bfdce4" d="M0 0h400v300H0z" /><path fill="#5d8f5b" d="M0 70c30-34 62-28 84-6 24-34 70-30 92 2 26-30 66-26 88 2 30-34 92-34 136 6v60H0z" />
        {told && id === "dog" && <g><path fill="#8a5a34" d="M172 94c-4-34 10-52 28-52s32 18 28 52z" /><path fill="#6b4324" d="M176 48c-14 0-18 16-14 32 10-2 16-12 18-26zM224 48c14 0 18 16 14 32-10-2-16-12-18-26z" /><circle cx="190" cy="64" r="3.500" fill="#20292c" /><circle cx="210" cy="64" r="3.500" fill="#20292c" /><ellipse cx="200" cy="76" rx="7" ry="5" fill="#20292c" /></g>}
        <path fill="#e3d2ae" d="M0 96h62v170H0zM338 96h62v170h-62z" /><path fill="#c9b387" d="M0 88h66v14H0zM334 88h66v14h-66z" />
        <path fill={id === "dog" ? "#2f6b52" : "#2f5f86"} d="M66 92h268v174H66z" /><path stroke="#fff" strokeOpacity=".22" strokeWidth="4" d="M88 92v174M112 92v174M288 92v174M312 92v174M200 92v174" /><path fill="#8d8f8c" d="M0 266h400v34H0z" />
      </>}
      {inside && <>
        <path fill="#eef0e6" d="M0 0h400v176H0z" /><path fill={id === "exit" ? "#8fb8b0" : id === "quiet" ? "#9cc0d2" : "#c9b48f"} d="M0 176h400v84H0z" /><path fill="#00000022" d="M0 172h400v5H0z" /><path fill="#b9b3a6" d="M0 260h400v40H0z" />
        <path fill="#fff" d="M120 14h160v9H120z" /><path fill="#cfd3cd" d="M112 10h8v17h-8zM280 10h8v17h-8z" />
        {told && id === "exit" && <g><path fill="#fdf3c9" d="M322 120h58v140h-58z" /><path fill="#7b5a3c" d="M322 120l24 14v138l-24-12z" /></g>}
        {told && id === "quiet" && <Barred><path fill="#20292c" d="M-17-5h9l15-10v30L-8 5h-9z" /></Barred>}
        {told && id === "smoking" && <Barred><path fill="#20292c" d="M-19 1h29v7h-29z" /><path fill={red} d="M12 1h7v7h-7z" /></Barred>}
      </>}
      {id === "shoes" && <>
        <path fill="#f0dcb4" d="M0 0h400v300H0z" /><path fill="#8b4a2b" d="M44 0h312v236H44z" /><path fill="#a65f38" d="M58 0h136v236H58zM206 0h136v236H206z" /><path fill="#c9bfae" d="M20 236h360v26H20z" /><path fill="#b3a893" d="M0 262h400v38H0z" />
        {told && [[92, "#3b3f58"], [148, "#7a3b2a"], [250, "#2f6b52"]].map(([x, c]) => <g key={x} transform={`translate(${x} 276)`}><ellipse cx="0" cy="0" rx="17" ry="6" fill={c as string} /><ellipse cx="24" cy="6" rx="17" ry="6" fill={c as string} /><path d="M-6-1q6-7 12 0M18 5q6-7 12 0" fill="none" stroke="#f0dcb4" strokeWidth="2.500" /></g>)}
      </>}
      {id === "closed" && <>
        <path fill="#d8b98e" d="M0 0h400v300H0z" /><path fill="#8b9aa0" d="M34 0h332v262H34z" /><path stroke="#6f7e85" strokeWidth="3" d={Array.from({ length: 15 }, (_, i) => `M34 ${16 + i * 17}h332`).join("")} /><path fill="#a9a393" d="M0 262h400v38H0z" />
        {told && <g><path d="M190 240v-9a10 10 0 0 1 20 0v9" fill="none" stroke="#3d474b" strokeWidth="5" /><rect x="183" y="238" width="34" height="26" rx="4" fill="#d9a531" /></g>}
      </>}
      {told && id === "parking" && <Barred><path d="M-7 15v-30h9a9 9 0 0 1 0 18h-9" fill="none" stroke="#22597a" strokeWidth="6" /></Barred>}
    </svg>
  );
}

export function Day({ profile, setStage, onRead, next }: { profile: Profile; setStage: (n: ReactNode) => void; onRead: (id: DayId, day: number) => void; next: () => void }) {
  const { city, hint } = profile;
  const [day] = useState(() => dayOf());
  const { id, where } = signFor(day), text = daySign(city, id), audio = `day/${id}`;
  const [options] = useState(() => mix([id, ...mix(DAYS.map((d) => d.id).filter((d) => d !== id)).slice(0, 2)]));
  const [heard, setHeard] = useState<number[]>([]);
  const [picked, setPicked] = useState<DayId | null>(null);
  const told = picked === id, h = useHeading(told);
  useEffect(() => { setStage(<figure className={`daysign d-${id}`}><Scene id={id} told={told} /><b lang={city}>{text[0]}</b></figure>); }, [told]);
  const all = pieces(text[0]), read = DAYS.filter((d) => profile.days?.[`${city}:${d.id}`] !== undefined).length;
  let n = 0;
  return (
    <>
      <h1 tabIndex={-1} ref={h}>{told ? <span lang={hint}>{inHint(text, profile)}</span> : "What does this sign say?"}</h1>
      <p className="do">{told ? `${where} You have read ${read} of the ${DAYS.length} signs that are everywhere.` : "Stuck? Tap the pieces to hear them."}</p>
      <div className="found"><p>{text[0].split(" ").map((w, k) => <span key={k}>{pieces(w).map((p) => { const i = n++; return (
        <button key={i} className={heard.includes(i) || told ? "heard" : ""} onClick={() => { setHeard([...heard, i]); clip(city, soFarClip(text[0], audio, i)); }}><b lang={city}>{all[i]!.text}</b><small lang={hint}>{hint === "hi" ? deva(p.said) : p.sound}</small></button>); })}</span>)}</p></div>
      {told ? (
        <>
          <div className="row"><button className="quiet" onClick={() => clip(city, audio)}>Hear it again</button></div>
          <button className="main" onClick={next}>Back to the street</button>
        </>
      ) : (
        <>
          <div className="sounds long">{options.map((o) => <button key={o} lang={hint} className={picked === o ? "wrong" : ""} onClick={() => { setPicked(o); if (o === id) { clip(city, audio); onRead(id, day); } }}>{inHint(daySign(city, o), profile)}</button>)}</div>
          <p className="note" role="status">{picked && "Not that one. Sound it out and try again."}</p>
        </>
      )}
    </>
  );
}

/* ---------- a small story over several shops ---------- */
type Phase = "start" | "sign" | "find" | "got" | "end";
export function Run({ profile, errand: offered, from, stand, setStage, setMood, onDone, card, next }: {
  profile: Profile; errand: Errand | null; from: PlaceId; stand: (place: PlaceId, spot: Spot) => void; setStage: (n: ReactNode) => void; setMood: (m: Mood) => void; onDone: (id: string) => void; card?: () => void; next: () => void;
}) {
  const { city, hint } = profile;
  const [errand] = useState(offered); // finishing it changes what is offered next
  const [at, setAt] = useState(0);
  const [phase, setPhase] = useState<Phase>("start");
  const [wrong, setWrong] = useState<PlaceId | null>(null);
  const [slip, setSlip] = useState(-1);
  const alive = useRef(true);
  useEffect(() => { alive.current = true; if (!errand) next(); return () => { alive.current = false; }; }, []);
  const stop = errand?.stops[at], place = stop?.place ?? from, last = at + 1 === errand?.stops.length;
  const [signs] = useState(() => errand?.stops.map((s) => mix([s.place, ...mix(STREET[city].filter((p) => p !== s.place)).slice(0, 2)])) ?? []);
  const [order] = useState(() => mix([0, 1, 2, 3, 4, 5]));
  const h = useHeading(phase + at);
  const p = placeIn(city, place), item = p.words[stop?.item ?? 0]!;
  useEffect(() => {
    if (phase !== "find") return setStage(null);
    setStage(<Shelf city={city} hint={hint} place={place} order={order} open={slip >= 0 ? [slip] : []} wrong={slip} onPick={(i) => {
      clip(city, `${place}/w${i}`);
      if (i !== stop!.item) return setSlip(i);
      setMood("pleased"); setSlip(-1); setPhase("got");
    }} />);
  }, [phase, at, slip]);
  if (!errand || !stop) return null;
  const say = (x: { en: string; hi: string }) => <span lang={hint}>{hint === "hi" ? x.hi : x.en}</span>;
  const ask = (i: number) => { const to = errand.stops[i]!.place, prev = i ? errand.stops[i - 1]!.place : from; stand(prev === to ? signs[i]!.find((x) => x !== to)! : prev, "street"); // never in front of the answer
    setMood("calm"); setWrong(null); setAt(i); setPhase("sign"); };
  const steps = <p className="count">Stop {at + 1} of {errand.stops.length}</p>;

  if (phase === "start") return (
    <>
      <h1 tabIndex={-1} ref={h}>{say(errand)}</h1>
      <p className="do">Find each shop by its sign, then pick up what you need.</p>
      <ol className="stops">{errand.stops.map((s) => <li key={s.place}>{say(s)}</li>)}</ol>
      <button className="main" onClick={() => ask(0)}>Set off</button>
      <div className="row"><button className="quiet" onClick={next}>Not now</button></div>
    </>
  );
  if (phase === "sign") return (
    <div className="card" key={at}>
      {steps}
      <h1 tabIndex={-1} ref={h}>{say(stop)}</h1>
      <p className="do">Which sign says “{nameOf(city, place)}”?</p>
      <div className="sounds long signs">{signs[at]!.map((s) => <button key={s} lang={city} className={wrong === s ? "wrong" : ""} onClick={() => {
        clip(city, `${s}/sign`);
        if (s !== place) return setWrong(s);
        stand(place, "counter"); setPhase("find");
      }}>{placeIn(city, s).sign[0]}</button>)}</div>
      <p className="note" role="status">{wrong && <>That one says <strong>{nameOf(city, wrong)}</strong>. Look again.</>}</p>
    </div>
  );
  if (phase === "find") return (
    <div className="card" key={at}>
      {steps}
      <h1 tabIndex={-1} ref={h}>Find “<span className="target" lang={hint}>{inHint(item, profile)}</span>”.</h1>
      <p className="do">Read {metaOf(place).shelf} and tap the right one.</p>
      <p className="note" role="status">{slip >= 0 && <>That one says <strong lang={hint}>{inHint(p.words[slip]!, profile)}</strong>. Keep looking.</>}</p>
    </div>
  );
  if (phase === "got") return (
    <div className="card" key={at}>
      {steps}
      <h1 tabIndex={-1} ref={h}>Got it: <span lang={hint}>{inHint(item, profile)}</span>.</h1>
      <p className="wordboard" lang={city}>{item[0]}</p>
      <button className="main" onClick={() => finished(300).then((ok) => {
        if (!alive.current) return;
        if (!ok) hush();
        if (!last) return ask(at + 1);
        onDone(errand.id); setPhase("end");
      })}>{last ? "Finish the errand" : "Next stop"}</button>
    </div>
  );
  return (
    <div className="card">
      <h1 tabIndex={-1} ref={h}><span lang={hint}>{errand.end[hint === "hi" ? 1 : 0]}</span></h1>
      <p className="do">You read {errand.stops.length} signs and {errand.stops.length} labels to get here.</p>
      <ul className="words">{errand.stops.map((s) => <li key={s.place}><button onClick={() => clip(city, `${s.place}/w${s.item}`)}><b lang={city}>{placeIn(city, s.place).words[s.item]![0]}</b><small lang={hint}>{inHint(placeIn(city, s.place).words[s.item]!, profile)}</small></button></li>)}</ul>
      <button className="main" onClick={next}>Back to the street</button>
      {card && <div className="row"><button className="quiet" onClick={card}>Send a postcard</button></div>}
    </div>
  );
}

/* ---------- a picture of your street ---------- */
const FROM: Partial<Record<City, string>> = { ml: "കൊച്ചിയിൽ നിന്ന് സ്നേഹത്തോടെ", kn: "ಬೆಂಗಳೂರಿನಿಂದ ಪ್ರೀತಿಯೊಂದಿಗೆ", hi: "दिल्ली से प्यार सहित", ta: "சென்னையிலிருந்து அன்புடன்", te: "హైదరాబాద్ నుండి ప్రేమతో" };
const CARD = { w: 1500, h: 1050, edge: 36, foot: 226 };
export function Postcard({ profile, street, done, setStage, next }: { profile: Profile; street: RefObject<StreetHandle | null>; done: PlaceId[]; setStage: (n: ReactNode) => void; next: () => void }) {
  const { city } = profile, name = CITIES[city].city, line = useRef<HTMLParagraphElement>(null);
  const [card, setCard] = useState<File | null>(null);
  const [note, setNote] = useState("");
  const count = `I can read ${done.length} ${done.length === 1 ? "sign" : "signs"} in ${name}`;
  useEffect(() => {
    let live = true, url = "";
    (async () => {
      const font = getComputedStyle(line.current!).fontFamily;
      await Promise.all([document.fonts.load(`650 80px ${font}`, FROM[city]), document.fonts.load('700 34px "Alte Haas"')]);
      const { w, h, edge, foot } = CARD, order = STREET[city];
      // Stand where most of the finished places are side by side.
      const lit = (i: number) => [i - 1, i, i + 1].filter((k) => order[k] && done.includes(order[k])).length;
      const best = order.map((_, i) => i).slice(1, -1).sort((a, b) => lit(b) - lit(a) || a - b)[0]!;
      const view = live && street.current?.snap(order[best]!, w - 2 * edge, h - edge - foot);
      if (!view) return live && setNote("This device can't draw the street, so there is no picture to send.");
      const c = document.createElement("canvas"), g = c.getContext("2d")!; c.width = w; c.height = h;
      g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.drawImage(view, edge, edge);
      g.textBaseline = "middle"; g.fillStyle = red;
      let size = 84; do g.font = `650 ${size}px ${font}`; while (g.measureText(FROM[city]!).width > w - 2 * edge - 24 && (size -= 2));
      g.fillText(FROM[city]!, edge + 12, h - foot + 86);
      g.font = '700 34px "Alte Haas", sans-serif'; g.fillStyle = "#20292c"; g.fillText(count, edge + 12, h - 52);
      g.textAlign = "right"; g.fillStyle = "#56646a"; g.font = '400 30px "Alte Haas", sans-serif'; g.fillText("aryasuneesh.github.io/swalpa", w - edge - 12, h - 52);
      const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/jpeg", 0.92));
      if (!live || !blob) return;
      url = URL.createObjectURL(blob);
      setCard(new File([blob], `swalpa-${name.toLowerCase()}.jpg`, { type: "image/jpeg" }));
      setStage(<img className="photo postcard" src={url} alt={`A postcard of your street in ${name}`} />);
    })();
    return () => { live = false; URL.revokeObjectURL(url); };
  }, []);
  const keep = () => { const a = document.createElement("a"), url = URL.createObjectURL(card!); a.href = url; a.download = card!.name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 5000); setNote("Saved to your downloads."); };
  const canShare = !!card && !!navigator.canShare?.({ files: [card] });
  const share = () => navigator.share({ files: [card!], text: `${count}.` }).catch((e) => { if (e.name !== "AbortError") setNote("Sharing didn't work here. Save the picture instead."); });
  return (
    <>
      <h1 tabIndex={-1}>A postcard from {name}</h1>
      <p className="do" lang={city} ref={line}>{FROM[city]}</p>
      <p className="lead">This is your street, with a garland on every place you have finished. Finish more and the picture changes.</p>
      <button className="main" disabled={!card} onClick={canShare ? share : keep}>{canShare ? "Share it" : "Save the picture"}</button>
      <p className="note" role="status">{note}</p>
      <div className="row">{canShare && <button className="quiet" onClick={keep}>Save the picture</button>}<button className="quiet" onClick={next}>Back to the street</button></div>
    </>
  );
}
