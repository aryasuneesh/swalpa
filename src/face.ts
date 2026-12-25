import { envelope } from "./voice";
// The moving part of a face: brows, eyes and one mouth, painted fresh whenever something changes.
export type Mood = "calm" | "listening" | "thinking" | "pleased" | "puzzled";
type Shape = { open: number; wide: number; smile: number; brow: number; skew: number; gx: number; gy: number; lid: number; tilt: number; nod: number };
export type Face = Shape & { ink: string; tache: boolean; blinkAt: number; key: string; since: number; mood: Mood };
export const newFace = ({ brow, tache }: { brow: string; tache: boolean }): Face => ({ open: 0, wide: 0, smile: 0.6, brow: 0, skew: 0, gx: 0, gy: 0, lid: 0, tilt: 0, nod: 0, ink: brow, tache, blinkAt: Math.random() * 3, key: "", since: 0, mood: "calm" });
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

// How each mood rests between words. skew lifts one brow and lowers the other; gx and gy move the eyes.
const MOODS: Record<Mood, Partial<Shape>> = {
  calm: { smile: 0.6, brow: 0.05 },
  listening: { smile: 0.55, brow: 0.95, tilt: 0.06 },
  thinking: { smile: -0.1, brow: 0.35, skew: 0.6, gx: 4.4, gy: -3.4, tilt: -0.05 },
  pleased: { smile: 1.75, brow: 0.9, open: 0.3, wide: 0.5 },
  puzzled: { smile: 0.1, brow: 0.8, skew: 0.4, open: 0.16, tilt: 0.085 },
};

/** Moves the face towards its mood and the voice that is playing. True when it has to be painted again. */
export function feel(f: Face, mood: Mood, facing: boolean, now: number, dt: number, calm: boolean) {
  if (mood !== f.mood) { f.mood = mood; f.since = now; }
  const [open, wide, talking] = facing ? envelope() : [0, 0, false], rest = MOODS[mood];
  const to = (key: keyof Shape, v: number, speed: number) => { f[key] += (v - f[key]) * (1 - Math.exp(-dt * speed)); };
  to("open", talking ? open : rest.open ?? 0, talking ? (open > f.open ? 34 : 20) : 9); to("wide", talking ? wide : rest.wide ?? 0, 16);
  to("smile", talking ? (mood === "pleased" ? 0.95 : mood === "puzzled" ? 0 : 0.35) : rest.smile!, 6);
  to("brow", calm ? rest.brow! * 0.6 : (rest.brow ?? 0) * (talking ? 0.6 : 1) + (talking ? open * 0.7 : 0), 9);
  to("skew", rest.skew ?? 0, 7); to("gx", rest.gx ?? 0, 7); to("gy", rest.gy ?? 0, 7); to("tilt", rest.tilt ?? 0, 5);
  const t = now - f.since; // two quick nods when something went right
  f.nod = mood === "pleased" && t < 0.9 ? Math.sin((t / 0.9) * Math.PI * 4) ** 2 * 6 : 0;
  if (now > f.blinkAt + 0.16) f.blinkAt = now + 2.2 + Math.random() * 2.6;
  f.lid = calm ? 0 : clamp(1 - Math.abs(now - f.blinkAt - 0.08) / 0.07, 0, 1);
  const key = [f.open, f.wide, f.smile, f.brow, f.skew, f.gx, f.gy, f.lid].map((v) => v.toFixed(2)).join();
  return key !== f.key && !!(f.key = key);
}

export function drawFace(g: CanvasRenderingContext2D, { open, wide, smile, brow, skew, gx, gy, lid, ink, tache }: Face) {
  g.setTransform(5, 0, 0, 5, 0, 0); g.clearRect(0, 0, 100, 80); g.translate(-350, -326); g.lineCap = g.lineJoin = "round";
  // brows rise from the inside a little more than the outside
  g.strokeStyle = ink; g.lineWidth = 4;
  for (const d of [-1, 1]) { const x = (k: number) => 400 + d * k, up = clamp((brow + skew * d) * 5, -5, 6); g.beginPath(); g.moveTo(x(9), 341 - up); g.quadraticCurveTo(x(18), 335 - up * 1.25, x(27), 341 - up * 0.55); g.stroke(); }
  for (const cx of [382, 418]) { // eyes close from the top and crease when smiling
    const h = 4.2 * (1 - lid) * (1 - clamp((smile - 0.6) * 0.8, 0, 1)), x = cx + gx, y = 353 + gy;
    if (h > 0.9) { g.fillStyle = "#1d1816"; g.beginPath(); g.ellipse(x, y, 4.2, h, 0, 0, 7); g.fill(); g.fillStyle = "#fffc"; g.beginPath(); g.arc(x + 1.4, y - h * 0.4, 1.1, 0, 7); g.fill(); }
    else { g.strokeStyle = "#1d1816"; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x - 5, y); g.quadraticCurveTo(x, y + (smile > 1.1 ? -6 : 3), x + 5, y); g.stroke(); } // happy eyes curve up, a blink curves down
  }
  // one mouth that opens out of the resting smile, so it never pops
  const w = (tache ? 11.5 : 13) * (1 + wide * 0.22 - open * 0.16 + (smile - 0.5) * 0.24), y = tache ? 387.5 : 386.5, bend = 6 * smile * (1 - open * 0.75);
  const corner = y - bend * 0.35 + open * 2.6, top = y + bend * 0.75 - open * 2.6, low = top + open * 12.5;
  const m = Math.min(1, open * 3), a = 0.3 + 0.2 * m, k = 0.62 + 0.3 * m; // a plain arc when closed, fuller when open
  const lips = () => { g.beginPath(); g.moveTo(400 - w, corner); g.bezierCurveTo(400 - w * k, top, 400 - w * a, top, 400, top); g.bezierCurveTo(400 + w * a, top, 400 + w * k, top, 400 + w, corner); g.bezierCurveTo(400 + w * k, low, 400 + w * a, low, 400, low); g.bezierCurveTo(400 - w * a, low, 400 - w * k, low, 400 - w, corner); g.closePath(); };
  if (open > 0.04) {
    g.save(); lips(); g.fillStyle = "#4a1c18"; g.fill(); g.clip();
    g.fillStyle = "#b5574e"; g.beginPath(); g.ellipse(400, low + 2, w * 0.6, 1.5 + open * 4, 0, 0, 7); g.fill();
    g.fillStyle = "#fbf6ea"; g.beginPath(); g.roundRect(400 - w * 0.7, top - 3, w * 1.4, 4 + Math.min(open, 0.6) * 3.4, 2); g.fill(); g.restore();
  }
  lips(); g.strokeStyle = "#6d2f25"; g.lineWidth = 2.8 - open * 0.6; g.stroke();
}
