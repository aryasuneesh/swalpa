import { useEffect, useRef, useState, type ReactNode } from "react";
import { pieces } from "../worker/roman.ts";
import { CITIES } from "../content/cities.ts";
import { PROBLEM, type Found, type Profile } from "./App";
import { allBeats, beatClip, deva, unitsOf } from "./letters.ts";
import { ask, clip, play } from "./voice";

/** Syllables of a word. Letters kept apart on the sign stay apart here. */
const split = (word: string) => word.split("\u200c").flatMap(pieces);

/** Phone photos are far bigger than needed. Redrawing also leaves out the place and time stored in the file. */
async function shrink(file: File) {
  const img = await createImageBitmap(file), k = Math.min(1, 1280 / Math.max(img.width, img.height));
  const canvas = Object.assign(document.createElement("canvas"), { width: Math.round(img.width * k), height: Math.round(img.height * k) });
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  for (const quality of [0.85, 0.7, 0.5]) {
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", quality));
    if (blob && blob.size < 480_000) return blob;
  }
  throw new Error("too big");
}

export function Hunt({ profile, known, setStage, onFound, next }: { profile: Profile; known: Set<string>; setStage: (n: ReactNode) => void; onFound: (f: Found) => void; next: () => void }) {
  const { city, hint } = profile, language = CITIES[city].language;
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [sign, setSign] = useState<(Found & { audio?: string }) | null>(null);
  const alive = useRef(true), url = useRef("");
  useEffect(() => { alive.current = true; return () => { alive.current = false; URL.revokeObjectURL(url.current); }; }, []);

  const look = async (file?: File) => {
    if (!file) return;
    setNote(""); setSign(null); setBusy(true);
    const photo = await shrink(file).catch(() => null);
    if (!alive.current) return;
    if (!photo) { setBusy(false); return setNote("We couldn't open that photo. Try another one."); }
    URL.revokeObjectURL(url.current);
    url.current = URL.createObjectURL(photo);
    setStage(<img className="photo" src={url.current} alt="Your photo of the sign" />);
    const r = await ask("/see", { city, hint }, photo);
    if (!alive.current) return;
    setBusy(false);
    if (r.error) return setNote(PROBLEM[r.error] ?? PROBLEM.busy!);
    if (!r.lines?.length) return setNote(`We couldn't find any ${language} in that photo. Try standing closer, with the sign straight on.`);
    const found = { city, lines: r.lines, meaning: r.meaning ?? "" };
    onFound(found);
    setSign({ ...found, audio: r.audio });
  };
  const pick = (label: string, main = false) => (
    <label className={main ? "main pick" : "quiet pick"}>{label}
      <input className="hush" type="file" accept="image/*" disabled={busy} onChange={(e) => { look(e.target.files?.[0]); e.target.value = ""; }} /></label>
  );
  const before = (profile.found ?? []).filter((f) => f.city === city);

  if (sign) return <Read key={sign.lines.join()} sign={sign} hint={hint} known={known} more={pick("Try another sign")} next={next} />;
  return (
    <>
      <h1 tabIndex={-1}>{busy ? "Reading your sign…" : "Seen a sign outside?"}</h1>
      <p className="lead">{busy ? "This takes a few seconds. Try reading it yourself first." : `Photograph any ${language} sign and see how much of it you can already read.`}</p>
      <p className="note" role="status">{note}</p>
      {!busy && <>{pick(note ? "Try another photo" : "Take or choose a photo", true)}
        <p className="small">Your photo goes to Sarvam AI to be read. Swalpa doesn't keep it.</p></>}
      {!busy && before.length > 0 && (
        <section className="group"><h2>Signs you've found</h2>
          <ul className="finds">{before.map((f) => <li key={f.lines.join()}><button onClick={() => { setNote(""); setStage(null); setSign(f); }}><b lang={city}>{f.lines[0]}</b><small lang={hint}>{f.meaning}</small></button></li>)}</ul></section>
      )}
    </>
  );
}

/** The sign, syllable by syllable. Sounds stay hidden until tapped, so you try each one yourself first. */
function Read({ sign: { city, lines, meaning, audio }, hint, known, more, next }: { sign: Found & { audio?: string }; hint: Profile["hint"]; known: Set<string>; more: ReactNode; next: () => void }) {
  const [shown, setShown] = useState<string[]>([]);
  const [told, setTold] = useState(false);
  const can = (t: string) => known.has(t) || unitsOf(t).every((u) => known.has(u));
  const all = lines.flatMap((l) => l.split(" ").flatMap((w) => split(w).map((p) => p.text))), yes = all.filter(can).length;
  return (
    <>
      <h1 tabIndex={-1}>{yes === all.length ? "You know every syllable here." : yes ? `You know ${yes} of ${all.length} syllables.` : "These are all new to you."}</h1>
      <p className="lead">{yes > 0 && "The green ones you have learned. "}Read it yourself, then tap a syllable to check.</p>
      <div className="found">{lines.map((line, l) => (
        <p key={l}>{line.split(" ").map((word, w) => (
          <span key={w}>{split(word).map((p, i) => {
            const id = `${l}-${w}-${i}`;
            return <button key={i} className={`${can(p.text) ? "known" : ""} ${shown.includes(id) ? "heard" : ""}`} onClick={() => { setShown((s) => [...new Set([...s, id])]); if (allBeats(city).has(p.text)) clip(city, beatClip(p.text)); }}>
              <b lang={city}>{p.text}</b><small lang={hint}>{hint === "hi" ? deva(p.said) : p.sound}</small>{can(p.text) && <span className="hush">, learned</span>}</button>;
          })}</span>
        ))}</p>
      ))}</div>
      <p className="note" role="status">{told && <span lang={hint}>{meaning}</span>}</p>
      <div className="row">
        {audio && <button className="quiet" onClick={() => play("data:audio/mpeg;base64," + audio)}>Hear the sign</button>}
        {meaning && !told && <button className="quiet" onClick={() => setTold(true)}>What it means</button>}
        {more}
      </div>
      <button className="main" onClick={next}>Back to the street</button>
    </>
  );
}
