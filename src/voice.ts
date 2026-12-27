const player = new Audio();
let speaking = ""; // the clip that belongs to the person in front of you, not to the teacher
let sounds = 0; // goes up with every new sound and every hush, so a wait can tell it was overtaken
let played = Promise.resolve();
let cut: (() => void) | null = null; // set while the microphone is open, so it never records the app itself
const start = (src: string) => {
  cut?.();
  sounds++;
  player.src = src;
  return (played = new Promise<void>((ok) => {
    player.onended = player.onerror = () => ok();
    setTimeout(ok, 10_000); // a stalled download must not hold anyone up
    player.play().catch(() => ok()); // blocked: captions carry the meaning
  }));
};
const sleep = (ms: number) => new Promise<void>((ok) => setTimeout(ok, ms));
/** Waits for the sound playing now to end, then a breath. False if another sound or screen took over meanwhile. */
export async function finished(breath = 500, least = 0) {
  const mine = sounds;
  await Promise.all([played.then(() => sleep(breath)), sleep(least)]);
  return mine === sounds;
}
export const play = (src: string) => { speaking = ""; return start(src); };
/** Same, but the person behind the counter is the one talking, so their mouth moves. */
export const say = (src: string) => { speaking = src; shapes(src); return start(src); };
/** Slows down the clip that is playing now. The next one is back to normal speed. */
export const slower = () => { player.playbackRate = 0.7; };
export const hush = () => { sounds++; played = Promise.resolve(); speaking = ""; player.pause(); };
export const file = (city: string, id: string) => `${import.meta.env.BASE_URL}audio/${city}/${id}.mp3`;
export const clip = (city: string, id: string) => play(file(city, id));

// How open and how wide a mouth should be, read from the recording itself, 60 times a second.
const known = new Map<string, [number, number][]>();
async function shapes(src: string) {
  if (known.has(src)) return;
  if (known.size > 40) known.clear();
  known.set(src, []);
  try {
    const a = await new OfflineAudioContext(1, 24000, 24000).decodeAudioData(await (await fetch(src)).arrayBuffer()), d = a.getChannelData(0), hop = Math.floor(a.sampleRate / 60), out: [number, number][] = [];
    for (let i = 0; i + hop * 2 < d.length; i += hop) { let sum = 0, cross = 0; for (let k = i; k < i + hop * 2; k++) { sum += d[k]! * d[k]!; if (d[k]! * d[k + 1]! < 0) cross++; } out.push([Math.sqrt(sum / hop / 2), (cross / (hop * 2)) * a.sampleRate / 2]); }
    const loud = out.map((v) => v[0]).sort((x, y) => x - y)[Math.floor(out.length * 0.95)] || 1, fit = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
    known.set(src, out.map(([v, hz], i) => {
      const near = out.slice(Math.max(0, i - 9), i + 10).map((n) => n[0]), hi = Math.max(...near), lo = Math.min(...near);
      const beat = hi - lo > loud * 0.12 ? (v - lo) / (hi - lo) : 0.6, o = Math.min(1, fit(v / loud * 1.05 - 0.08, 0, 1) * (0.25 + 0.75 * beat)) * 0.85;
      return [hz > 3200 ? Math.min(o, 0.15) : o, fit((hz - 1000) / 900, -0.8, 1) * Math.min(1, o * 4)]; // hissing sounds keep the teeth together
    }));
  } catch { known.delete(src); }
}
/** The mouth right now: open, wide, and whether the person is talking at all. */
export function envelope(): [number, number, boolean] {
  if (!speaking || player.paused || player.ended) return [0, 0, false];
  const [open, wide] = known.get(speaking)?.[Math.floor((player.currentTime + 0.04) * 60)] ?? [0, 0];
  return [open, wide, true];
}

const PAUSE = 1.5, PATIENCE = 10; // seconds: learners stop between syllables, so a short gap is not the end
/** Follows how loud the room is, one reading at a time, and says when someone starts, when they are done, and when nobody came. */
export function listener() {
  const recent: number[] = [];
  let waited = 0, voice = 0, quiet = 0, run = 0, spoke = false, told = false;
  return (level: number, secs: number): "voice" | "done" | "nobody" | undefined => {
    recent.push(level); if (recent.length > 80) recent.shift();
    const floor = [...recent].sort((a, b) => a - b)[Math.floor(recent.length * 0.1)]!, loud = level > Math.max(0.006, Math.min(floor * 2.5, 0.05));
    waited += secs; run = loud ? run + secs : 0; quiet = run > 0.06 ? 0 : quiet + secs; // a click is not a voice
    voice = loud ? voice + secs : spoke ? voice : Math.max(0, voice - secs / 2);
    if (told) return;
    if (!spoke && voice > 0.15) { spoke = true; quiet = 0; return "voice"; }
    if (spoke ? quiet > PAUSE : waited > PATIENCE) { told = true; return spoke ? "done" : "nobody"; }
  };
}
let allowed = false, ears: AudioContext | undefined;
/** Whether the microphone can open without a question popping up. The first time has to be a tap. */
export const mayListen = async () => allowed || (await navigator.permissions?.query({ name: "microphone" as PermissionName }).then((p) => p.state === "granted", () => false)) === true;

const MAX_MS = 25_000;
/** voice: someone began. done: they stopped. nobody: silence. cut: the app started a sound. limit: too long. */
export async function record(on: (why: "voice" | "done" | "nobody" | "cut" | "limit") => void) {
  hush();
  const mine = (cut = () => on("cut"));
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).catch((e) => { if (cut === mine) cut = null; throw e; });
  allowed = true;
  const type = ["audio/webm;codecs=opus", "audio/mp4"].find((t) => MediaRecorder.isTypeSupported(t));
  const rec = new MediaRecorder(stream, { ...(type && { mimeType: type }), audioBitsPerSecond: 32_000 });
  const parts: Blob[] = [];
  rec.ondataavailable = (e) => parts.push(e.data);
  const ended = new Promise<Blob>((done) => (rec.onstop = () => {
    stream.getTracks().forEach((t) => t.stop());
    clearTimeout(timer); clearInterval(ticker); source.disconnect(); if (cut === mine) cut = null;
    done(new Blob(parts, { type: rec.mimeType }));
  }));
  rec.start();
  const timer = setTimeout(on, MAX_MS, "limit");
  const room = (ears ??= new AudioContext()), source = room.createMediaStreamSource(stream), meter = room.createAnalyser(), wave = new Float32Array(meter.fftSize), hear = listener();
  room.resume().catch(() => {}); source.connect(meter);
  let last = performance.now();
  const ticker = setInterval(() => {
    const t = performance.now(), secs = Math.min(0.25, (t - last) / 1000); last = t;
    if (room.state !== "running") return; // can't measure: the button still stops it
    meter.getFloatTimeDomainData(wave);
    const why = hear(Math.sqrt(wave.reduce((sum, v) => sum + v * v, 0) / wave.length), secs); if (why) on(why);
  }, 50);
  return () => {
    if (rec.state !== "inactive") rec.stop();
    return ended;
  };
}

/** Whether anyone spoke. Silence must never be sent: speech recognition answers it with a word nobody said. */
export function voiced(d: Float32Array, rate: number) {
  const hop = Math.floor(rate / 50), loud: number[] = [];
  for (let i = 0; i + hop <= d.length; i += hop) { let sum = 0; for (let k = i; k < i + hop; k++) sum += d[k]! * d[k]!; loud.push(Math.sqrt(sum / hop)); }
  const floor = [...loud].sort((a, b) => a - b)[Math.floor(loud.length * 0.1)] ?? 0;
  return loud.filter((v) => v > Math.max(0.003, Math.min(floor * 2, 0.02))).length >= 5; // a tenth of a second is the shortest yes
}
async function anyone(file: Blob) {
  try { const a = await new OfflineAudioContext(1, 16000, 16000).decodeAudioData(await file.arrayBuffer()); return voiced(a.getChannelData(0), a.sampleRate); } catch { return true; } // can't tell: let the server listen
}

export type Reply = { heard?: string; ok?: boolean; silent?: boolean; error?: string; audio?: string; lost?: boolean; lines?: string[]; meaning?: string; line?: { text: string; roman: string; meaning: string; done: string[]; asked?: number } };
export async function ask(path: "/read" | "/turn" | "/see", fields: Record<string, string>, file?: Blob): Promise<Reply> {
  const api = import.meta.env.VITE_API;
  if (!api) return { error: "offline" };
  if (file && path !== "/see" && !(await anyone(file))) return { silent: true };
  const form = new FormData();
  for (const [k, v] of Object.entries(fields)) form.set(k, v);
  if (file && path === "/see") form.set("photo", new File([file], "sign.jpg", { type: "image/jpeg" }));
  else if (file) form.set("audio", new File([file], file.type.includes("mp4") ? "a.mp4" : "a.webm", { type: file.type.split(";")[0] }));
  try {
    return await (await fetch(api + path, { method: "POST", body: form, signal: AbortSignal.timeout(path === "/see" ? 45_000 : 25_000) })).json();
  } catch {
    return { error: "offline" };
  }
}
