import type { ReactNode } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { STREET, placeIn, type City, type PlaceId } from "../content/places.ts";
import { scriptOf, type Script } from "../worker/roman.ts";
import { AutoFront, BusCabin, BusRail, BusSide, Car, Cart, CoffeeFilter, CoffeeTumbler, Counter, Kettle, PayStand, Person, Pump, PumpOffice, TeaGlass, browOf, faceOf, lookOf } from "./Art";
import { drawFace, feel, newFace, type Face, type Mood } from "./face.ts";
import { GUESTS, STROLLERS, bicycle, lightAt, scooter, strollerBody, strollerLeg, topOf, type Rgb, type Stroller } from "./life.ts";
import type { PasserId } from "../content/passers.ts";
import { Good } from "./Goods";
import { shopIn } from "./CityShops";

// The street, drawn with WebGL. Units match the shop drawings: 800 per shopfront, y grows downwards,
// z grows away from the road into the shops. Every picture is a flat card standing somewhere in that space.
const PAVE = 626, ROAD = 650, KERB = -190;
const HOME = -760, EYE = 392; // where you stand while walking
/** street: walking along. board: the lettering fills the view. sign: the whole shopfront. counter: inside, facing the person. meet: on the pavement, facing someone who stopped you. */
export type Spot = "street" | "board" | "sign" | "counter" | "meet";
/** What is painted on a board. whole: the word that text is the beginning of, so it stays put while it grows. below: the pieces of the word, or blanks. */
export type Writing = { text: string; en?: string; lit?: boolean; whole?: string; below?: { t: string; on: boolean }[] };
const SPOTS = { street: { z: HOME, y: EYE }, board: { z: -620, y: 205 }, sign: { z: -600, y: 330 }, counter: { z: 96, y: EYE }, meet: { z: -500, y: 372 } };

type P3 = [number, number, number];
type Quad = {
  tex: WebGLTexture; pts?: P3[]; u: number; v: number; light: number; inside?: boolean; when?: () => boolean;
  glow?: boolean; // lit by a lamp, so it stays bright after dark
  ride?: Mover; hip?: [y: number, phase: number]; // carried along by someone; a leg swings from the hip
  post?: { x: number; y: number; w: number; h: number; z: number }; // always turns to face you
  fan?: P3; sway?: Body; flag?: { x: number; y: number; h: number; from: number; to: number };
};
type Block = { mid: number; near?: boolean; quads: Quad[] };
type Look = { wall: string; top: number; roof: "tile" | "flat" | "balcony"; trim: string } | { open: [string, string] } | { yard: true } | { station: true } | { booth: string };
type Mover = { x: number; v: number; walks: boolean; block: Block };
type Body = { face: Face; mid: number; waist: number; size: number };
type Shop = Body & { id: PlaceId; x: number; canvas: HTMLCanvasElement; faceTex: WebGLTexture; served: boolean; repaint: (w: Writing, ink?: number) => void };
type Pen = CanvasRenderingContext2D;

// What gives each city its own streets. Fruit and vegetables stand under one market board, side by side.
const LOCAL: Record<City, { market: string; auto: string; bus: [body: string, band: string, floor: string]; tiles: boolean; palms?: boolean; board: "frame" | "painted" | "band" | "bulbs"; houses: [string, string, string, string] }> = {
  ml: { market: "ചന്ത", auto: "#2a3033", bus: ["#bd3a2c", "#f2dfa9", "#a83224"], tiles: true, palms: true, board: "frame", houses: ["#d8cfae", "#c5b3c9", "#e6d5b8", "#b7cfae"] },
  kn: { market: "ಮಾರುಕಟ್ಟೆ", auto: "#3d8a4c", bus: ["#3b7cae", "#eef3f5", "#326c98"], tiles: false, board: "frame", houses: ["#d8cfae", "#c5b3c9", "#e6d5b8", "#b7cfae"] },
  hi: { market: "मंडी", auto: "#2f8a4e", bus: ["#3f8f4f", "#eef3ea", "#327541"], tiles: false, board: "painted", houses: ["#c98f6f", "#e3cfa6", "#b5866c", "#d9b98a"] },
  ta: { market: "சந்தை", auto: "#e8b92e", bus: ["#d9739a", "#fff1f5", "#b8567c"], tiles: false, palms: true, board: "band", houses: ["#a9cfd6", "#f0d08a", "#e3a08a", "#bcd6a4"] },
  te: { market: "సంత", auto: "#e0a92e", bus: ["#c4533a", "#f3e6c4", "#a34028"], tiles: false, board: "bulbs", houses: ["#e6dcc6", "#b9c9b4", "#d9bfa4", "#c9b3a6"] },
};
const FONT: Record<Script, string> = { deva: "Devanagari", beng: "Bangla", guru: "Gurmukhi", gujr: "Gujarati", orya: "Odia", taml: "Tamil", telu: "Telugu", knda: "Kannada", mlym: "Malayalam" };
// Whatever is sold outdoors stands under a tarpaulin; the rest are shops in buildings.
const LOOKS: Record<City, Partial<Record<PlaceId, Look>>> = {
  ml: {
    tea: { open: ["#2f6fa3", "#3b7fb5"] }, bakery: { wall: "#e3b98f", top: -250, roof: "flat", trim: "#8c5a3c" }, medical: { wall: "#f1efe6", top: -300, roof: "flat", trim: "#1f7a4d" },
    fruit: { open: ["#d97a35", "#e38a44"] }, vegetable: { open: ["#2f7f74", "#3a9085"] }, fancy: { wall: "#e2a9a4", top: -400, roof: "balcony", trim: "#8a4a6b" }, juice: { wall: "#ecd98f", top: -340, roof: "flat", trim: "#4f8a5b" },
    bus: { yard: true }, auto: { yard: true }, petrol: { yard: true },
    bank: { wall: "#e9e4d3", top: -430, roof: "flat", trim: "#1f4e79" }, mess: { wall: "#e6dfc8", top: -270, roof: "tile", trim: "#a8391c" }, jewellery: { wall: "#dcd0c0", top: -450, roof: "flat", trim: "#8a2f1d" }, fish: { open: ["#2f8066", "#3f9478"] },
    clothes: { wall: "#c3d5d6", top: -260, roof: "tile", trim: "#24425e" }, shawarma: { wall: "#dcbf98", top: -330, roof: "flat", trim: "#7a3a2e" },
  },
  kn: {
    tea: { wall: "#d8c9a8", top: -280, roof: "flat", trim: "#6d5a52" }, bakery: { wall: "#c9b6cf", top: -400, roof: "balcony", trim: "#7a4f6b" }, medical: { wall: "#cfe0d6", top: -350, roof: "flat", trim: "#1f7a4d" },
    fruit: { open: ["#3a6ea5", "#4a80b8"] }, vegetable: { open: ["#c9a227", "#d8b545"] }, fancy: { wall: "#e8c79a", top: -330, roof: "flat", trim: "#8a4a6b" }, juice: { wall: "#b9d3a5", top: -420, roof: "balcony", trim: "#3f6f4a" },
    bus: { yard: true }, auto: { yard: true }, petrol: { yard: true },
    thindi: { wall: "#f0e2bd", top: -340, roof: "flat", trim: "#8a2f1d" }, milk: { booth: "#2a5fa5" }, chips: { wall: "#f0c987", top: -300, roof: "flat", trim: "#b5452a" }, jewellery: { wall: "#ead9d2", top: -430, roof: "balcony", trim: "#6b1f33" },
    bank: { wall: "#dfe3e4", top: -460, roof: "flat", trim: "#1f4e79" }, clothes: { wall: "#e6b7a2", top: -380, roof: "balcony", trim: "#24425e" }, shawarma: { wall: "#d5d0c0", top: -290, roof: "flat", trim: "#7a3a2e" },
  },
  hi: {
    sweets: { wall: "#f0cf9a", top: -400, roof: "balcony", trim: "#a8324a" }, momos: { open: ["#c4281c", "#d94a36"] }, medical: { wall: "#c9866a", top: -360, roof: "flat", trim: "#1f7a4d" },
    metro: { station: true }, auto: { yard: true }, tea: { open: ["#3a6ea5", "#4a80b8"] }, chaat: { open: ["#e0902c", "#eba545"] },
    books: { wall: "#dcc9a4", top: -440, roof: "balcony", trim: "#6b4a28" }, bank: { wall: "#b5705a", top: -330, roof: "flat", trim: "#f0e6d2" }, paratha: { wall: "#d3a78c", top: -410, roof: "balcony", trim: "#1d5c4a" },
    kirana: { wall: "#cbb58e", top: -350, roof: "flat", trim: "#2c5f8a" }, flowers: { open: ["#d9772c", "#e88f3f"] }, bangles: { wall: "#d9a6b8", top: -430, roof: "balcony", trim: "#a01f4a" },
    milk: { booth: "#1f56a0" }, clothes: { wall: "#e8b7c0", top: -390, roof: "balcony", trim: "#5a2d6e" }, juice: { wall: "#efd9a0", top: -300, roof: "flat", trim: "#e8731c" },
  },
  ta: {
    tea: { open: ["#1f6b52", "#2f8066"] }, flowers: { open: ["#c22a5e", "#d9487a"] }, mess: { wall: "#b9d9b0", top: -310, roof: "tile", trim: "#2f7d4a" }, bus: { yard: true }, auto: { yard: true },
    clothes: { wall: "#f0c46a", top: -470, roof: "flat", trim: "#a8232c" }, fruit: { open: ["#e8a51c", "#f0b840"] }, vegetable: { open: ["#8a3f7d", "#9c5490"] }, jewellery: { wall: "#8fc4c0", top: -420, roof: "balcony", trim: "#0f4a4a" },
    medical: { wall: "#cfe0f0", top: -290, roof: "flat", trim: "#1f56a0" }, bank: { wall: "#f0d9c0", top: -380, roof: "balcony", trim: "#1f5f8a" }, milk: { booth: "#1f7fae" }, biryani: { wall: "#e8a07a", top: -350, roof: "flat", trim: "#7a1f1a" }, kirana: { wall: "#c9d49a", top: -280, roof: "tile", trim: "#1f5f8a" },
    fish: { open: ["#2a6fb8", "#3f86cc"] }, sundal: { open: ["#f2a51d", "#fff3cf"] },
  },
  te: {
    thindi: { wall: "#f3dc8f", top: -300, roof: "flat", trim: "#7a1f1a" }, bakery: { wall: "#d3c3e0", top: -350, roof: "flat", trim: "#5a2d6e" }, bangles: { open: ["#8a3f7d", "#a8559a"] }, jewellery: { wall: "#ece6da", top: -450, roof: "flat", trim: "#24425e" },
    tea: { wall: "#c9b08c", top: -380, roof: "balcony", trim: "#6b1f1a" }, biryani: { wall: "#dfe8d6", top: -430, roof: "flat", trim: "#0f5c3f" }, auto: { yard: true }, petrol: { yard: true },
    milk: { booth: "#2f8a4e" }, flowers: { open: ["#2f8a4e", "#45a065"] }, clothes: { wall: "#c8b4dc", top: -460, roof: "flat", trim: "#6b1f5a" }, sweets: { wall: "#f3c1a0", top: -370, roof: "balcony", trim: "#a8391c" },
    kirana: { wall: "#a9c8d6", top: -260, roof: "tile", trim: "#c4281c" }, curry: { wall: "#f0b98a", top: -340, roof: "flat", trim: "#c4281c" }, medical: { wall: "#e0ead0", top: -400, roof: "balcony", trim: "#157347" }, juice: { wall: "#f2c9bd", top: -280, roof: "flat", trim: "#a8233f" },
  },
};
const PLAIN: Look = { wall: "#e0d3b8", top: -320, roof: "flat", trim: "#6d5a52" };

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const rest = () => new Promise((ok) => setTimeout(ok));

/* ---------- pictures ---------- */
const bench = document.createElement("div"), root = createRoot(bench);
/** Turns one of the drawings into an image that can be painted. */
async function image(art: ReactNode, [x, y, w, h]: number[], scale: number, colours = { counter: "", shirt: "" }) {
  flushSync(() => root.render(<svg>{art}</svg>));
  const css = `.shirt{fill:${colours.shirt}}.collar{fill:color-mix(in srgb,${colours.shirt},#fff 25%)}.counter{fill:${colours.counter}}`;
  const i = new Image();
  i.src = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w! * scale}" height="${h! * scale}" viewBox="${x} ${y} ${w} ${h}"><style>${css}</style>${bench.firstElementChild!.innerHTML}</svg>`);
  await i.decode();
  return i;
}
const shade = (g: Pen, x: number, y: number, w: number, h: number, stops: [number, string][], down = true) => { const f = down ? g.createLinearGradient(0, y, 0, y + h) : g.createLinearGradient(x, 0, x + w, 0); stops.forEach(([o, c]) => f.addColorStop(o, c)); g.fillStyle = f; g.fillRect(x, y, w, h); };
const box = (g: Pen, color: string, x: number, y: number, w: number, h: number) => { g.fillStyle = color; g.fillRect(x, y, w, h); };
const dot = (g: Pen, x: number, y: number, r: number) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const line = (g: Pen, ...at: number[]) => { g.beginPath(); g.moveTo(at[0]!, at[1]!); for (let i = 2; i < at.length; i += 2) g.lineTo(at[i]!, at[i + 1]!); g.stroke(); };
const shape = (g: Pen, color: string, ...at: number[]) => { g.fillStyle = color; g.beginPath(); g.moveTo(at[0]!, at[1]!); for (let i = 2; i < at.length; i += 2) g.lineTo(at[i]!, at[i + 1]!); g.fill(); };

function pane(g: Pen, x: number, y: number, w: number, h: number, trim: string) {
  box(g, "#00000022", x - 4, y + 6, w + 16, h + 8); box(g, "#fffaf0", x - 8, y - 8, w + 16, h + 16);
  shade(g, x, y, w, h, [[0, "#9dbecb"], [1, "#5b7f8e"]]);
  for (const s of [x - 44, x + w + 12]) { box(g, trim, s, y - 4, 32, h + 8); g.strokeStyle = "#0003"; g.lineWidth = 3; for (let i = 1; i < 9; i++) line(g, s + 5, y + i * h / 9, s + 27, y + i * h / 9); }
  g.strokeStyle = "#f3efe2"; g.lineWidth = 5; line(g, x + w / 2, y, x + w / 2, y + h);
  g.strokeStyle = "#2a3a40"; g.lineWidth = 2.5; for (let i = 1; i < 6; i++) line(g, x, y + i * h / 6, x + w, y + i * h / 6);
  box(g, "#cfc9b8", x - 22, y - 28, w + 44, 14); box(g, "#0002", x - 22, y - 14, w + 44, 6);
}
/** Sizes to the ink of the letters, so there is always clear space above and below. */
function lettering(g: Pen, font: string, text: string, x: number, y: number, w: number, h: number, color: string, whole = text) {
  if (!text) return;
  g.font = `650 100px ${font}`;
  const m = g.measureText(whole), a = m.actualBoundingBoxAscent, d = m.actualBoundingBoxDescent, k = Math.min(w / m.width, h / (a + d));
  g.font = `650 ${100 * k}px ${font}`; g.fillStyle = color; g.textAlign = whole === text ? "center" : "left"; g.fillText(text, whole === text ? x + w / 2 : x + (w - m.width * k) / 2, y + (h - (a + d) * k) / 2 + a * k);
}
const leafy = (g: Pen, w: number, base: number, n: number, r: number) => { for (let i = 0; i < n; i++) { g.fillStyle = ["#5f9a68", "#4f8a5a", "#74aa74"][i % 3]!; dot(g, (i * 389) % w, base - (i * 173) % 190, r + (i * 37) % 60); } };
const HEAPS = ["#e39a35", "#d2452f", "#8fae4d", "#eeb12f", "#a8506a", "#c79a62", "#6b3f73"];
/** Another seller further back in the market; y is the ground. */
function stall(g: Pen, face: HTMLImageElement, x: number, y: number, k: number, i: number) {
  g.save(); g.translate(x, y); g.scale(k, k);
  for (const p of [0, 332]) box(g, "#6b5442", p, -400, 9, 400);
  g.drawImage(face, 66 + (i % 2) * 40, -335, 160, 203);
  box(g, "#8a6239", 8, -140, 326, 34); box(g, "#6f4b28", 8, -106, 326, 90); box(g, "#a87a48", 8, -140, 326, 8);
  for (let h = 0; h < 4; h++) { g.fillStyle = HEAPS[(i * 2 + h) % 7]!; for (let r = 0; r < 3; r++) for (let c = 0; c < 4 - r; c++) dot(g, 29 + h * 80 + c * 17 + r * 8.5, -148 - r * 14, 10); }
  g.fillStyle = ["#2f6fa3", "#d9b13b", "#c4533a", "#4d8f6a", "#e9e4d3"][i % 5]!; g.beginPath(); g.moveTo(-26, -372); g.lineTo(18, -440); g.lineTo(322, -440); g.lineTo(366, -372); g.quadraticCurveTo(170, -348, -26, -372); g.fill();
  g.restore();
}

/* ---------- the street ---------- */
export type World = Awaited<ReturnType<typeof createWorld>>;
type Hooks = { moved: (place: PlaceId) => void; entered: (place: PlaceId) => void; shown: () => void; lost: () => void; met: () => void };

export async function createWorld(canvas: HTMLCanvasElement, city: City, first: PlaceId, hooks: Hooks) {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: false })!;
  if (!gl) throw new Error("no WebGL");
  const ORDER = STREET[city], local = LOCAL[city], ml = local.tiles, lookAt = (id: PlaceId) => LOOKS[city][id] ?? PLAIN;
  const script = `"Anek ${FONT[scriptOf(placeIn(city, ORDER[0]!).sign[0])!]} Variable"`, font = `${script},"Alte Haas",sans-serif`;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const asked = new URLSearchParams(location.search).get("hour"); // ?hour=18 shows the street at that time
  const sun = lightAt(asked ? Number(asked) : new Date().getHours());
  const Q = Math.min(innerWidth, innerHeight) < 600 ? 0.72 : 1; // phones get smaller pictures
  const off = new AbortController(), on = { signal: off.signal };

  const program = gl.createProgram();
  const VERTEX = `#version 300 es
    in vec3 p; in vec2 t; uniform vec3 cam; uniform vec2 turn; uniform vec4 lens; out vec2 uv; out vec2 away;
    void main(){ vec3 d = p - cam; float x = d.x*turn.x - d.z*turn.y, z = d.x*turn.y + d.z*turn.x;
      gl_Position = vec4(x*lens.x + lens.w*z, -d.y*lens.y + lens.z*z, z*1.0008 - 8.0, z); uv = t; away = d.xz; }`;
  const FRAGMENT = `#version 300 es
    precision highp float; in vec2 uv; in vec2 away; uniform sampler2D tex; uniform vec3 light; uniform vec3 far; out vec4 o;
    void main(){ vec4 c = texture(tex, uv); if (c.a < .02) discard; float f = smoothstep(1500., 6200., length(away)); o = vec4(mix(c.rgb*light, far*c.a, f*.94), c.a); }`;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(program, s);
  }
  gl.bindAttribLocation(program, 0, "p"); gl.bindAttribLocation(program, 1, "t");
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("shader");
  gl.useProgram(program);
  const [uCam, uTurn, uLens, uLight, uFar] = ["cam", "turn", "lens", "light", "far"].map((n) => gl.getUniformLocation(program, n));
  gl.uniform3f(uFar!, ...sun.far);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const sharp = gl.getExtension("EXT_texture_filter_anisotropic");

  const upload = (c: TexImageSource, repeat = false) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    return t;
  };
  /** Paint a texture in world units; x and y are the corner the painter sees as its origin. */
  const sheet = (w: number, h: number, scale: number, draw: (g: Pen) => void, x = 0, y = 0) => {
    const c = document.createElement("canvas"); c.width = Math.ceil(w * scale * Q); c.height = Math.ceil(h * scale * Q);
    const g = c.getContext("2d")!; g.scale(c.width / w, c.height / h); g.translate(-x, -y); draw(g);
    return c;
  };
  const paint = (w: number, h: number, scale: number, draw: (g: Pen) => void, { x = 0, y = 0, repeat = false } = {}) => upload(sheet(w, h, scale, draw, x, y), repeat);
  const paints = new Map<string, WebGLTexture>();
  const solid = (color: string) => { if (!paints.has(color)) paints.set(color, paint(4, 4, 2, (g) => box(g, color, 0, 0, 4, 4))); return paints.get(color)!; };

  type Extra = Partial<Pick<Quad, "u" | "v" | "light" | "inside" | "when" | "glow">>;
  const quad = (tex: WebGLTexture, pts: P3[], o: Extra = {}): Quad => ({ u: 1, v: 1, light: 1, ...o, tex, pts });
  const face = (tex: WebGLTexture, x: number, y: number, w: number, h: number, z: number, o?: Extra) => quad(tex, [[x, y, z], [x + w, y, z], [x + w, y + h, z], [x, y + h, z]], o);
  const flat = (tex: WebGLTexture, x: number, w: number, y: number, near: number, far: number, o?: Extra) => quad(tex, [[x, y, far], [x + w, y, far], [x + w, y, near], [x, y, near]], o);
  const wing = (tex: WebGLTexture, x: number, y: number, h: number, from: number, to: number, o?: Extra) => quad(tex, [[x, y, from], [x, y, to], [x, y + h, to], [x, y + h, from]], o);
  const post = (tex: WebGLTexture, x: number, y: number, w: number, h: number, z: number, o: Extra = {}): Quad => ({ u: 1, v: 1, light: 1, ...o, tex, post: { x, y, w, h, z } });

  /* ---------- pictures that everything shares ---------- */
  const auto = local.auto;
  const drawAuto = (g: Pen) => {
      g.fillStyle = "#e8b92e"; g.beginPath(); g.moveTo(30, 88); g.quadraticCurveTo(34, 8, 100, 6); g.lineTo(226, 6); g.quadraticCurveTo(250, 8, 258, 88); g.fill();
      g.fillStyle = "#2b3336"; g.beginPath(); g.roundRect(58, 24, 78, 122, 10); g.roundRect(146, 24, 86, 74, 10); g.fill(); box(g, "#7a3a2e", 72, 92, 56, 20); box(g, "#94513f", 72, 62, 14, 44); box(g, "#5d7480", 214, 34, 8, 60);
      g.fillStyle = auto; g.beginPath(); g.moveTo(14, 98); g.lineTo(60, 98); g.lineTo(62, 146); g.lineTo(140, 146); g.lineTo(144, 100); g.lineTo(256, 88); g.quadraticCurveTo(280, 108, 276, 148); g.lineTo(18, 160); g.fill(); box(g, "#e8b92e", 16, 112, 42, 6); box(g, "#e8b92e", 152, 112, 116, 6);
      for (const x of [66, 236]) { g.fillStyle = "#15191a"; dot(g, x, 162, 27); g.fillStyle = "#aab6ba"; dot(g, x, 162, 12); }
  };
  const autoArt = sheet(290, 190, 3, drawAuto);
  const T = {
    ledge: solid("#d9d4c5"), under: solid("#8f8b80"), metal: solid("#59686e"), pole: solid("#7a5c40"), tube: solid("#fffff4"),
    pave: paint(200, 190, 1.6, (g) => { box(g, "#b9b6ab", 0, 0, 200, 190); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) box(g, (i * 3 + j) % 3 ? "#c4c1b5" : "#bcb8ab", i * 50 + 2, j * 47.5 + 2, 46, 43.5); }, { repeat: true }),
    kerb: paint(160, 24, 2, (g) => { box(g, "#f1f2ec", 0, 0, 160, 24); box(g, "#2f3638", 0, 0, 80, 24); }, { repeat: true }),
    road: paint(600, 1300, 0.9, (g) => { box(g, "#73797a", 0, 0, 600, 1300); for (let i = 0; i < 900; i++) box(g, i % 2 ? "#7d8384" : "#6a7071", (i * 131) % 600, (i * 277) % 1300, 5, 4); shade(g, 0, 0, 600, 70, [[0, "#0003"], [1, "#0000"]]); box(g, "#eceade", 60, 640, 320, 16); }, { repeat: true }),
    tarmac: paint(400, 400, 1, (g) => { box(g, "#83898a", 0, 0, 400, 400); for (let i = 0; i < 260; i++) box(g, i % 2 ? "#8c9293" : "#7a8081", (i * 131) % 400, (i * 277) % 400, 5, 4); }, { repeat: true }),
    earth: paint(400, 400, 1, (g) => { box(g, "#b98f6c", 0, 0, 400, 400); for (let i = 0; i < 260; i++) box(g, i % 2 ? "#c49b78" : "#ab825f", (i * 131) % 400, (i * 277) % 400, 7, 4); }, { repeat: true }),
    sand: paint(400, 400, 1, (g) => { box(g, "#e3cb9a", 0, 0, 400, 400); for (let i = 0; i < 260; i++) box(g, i % 2 ? "#ecd8ad" : "#d6bb86", (i * 131) % 400, (i * 277) % 400, 6, 4); }, { repeat: true }),
    sky: paint(1000, 600, 1, (g) => {
      const [high, low, edge] = sun.sky; shade(g, 0, 0, 1000, 600, [[0, high], [0.62, low], [1, edge]]);
      if (sun.stars) { g.fillStyle = "#fff"; for (let i = 0; i < 70; i++) { g.globalAlpha = 0.25 + (i % 4) * 0.2; dot(g, (i * 389) % 1000, (i * 173) % 340, i % 9 ? 1.1 : 1.9); } g.globalAlpha = 1; g.fillStyle = "#f6efd2"; dot(g, 700, 150, 21); g.fillStyle = high; g.globalAlpha = 0.9; dot(g, 710, 144, 18); g.globalAlpha = 1; }
      g.fillStyle = sun.stars ? "#8f9ac42e" : sun.lamps ? "#ffe3c08c" : "#ffffffb8";
      for (const [x, y, k] of [[180, 190, 1.2], [520, 120, 1.7], [850, 240, 1]] as P3[]) for (const [a, b, r] of [[0, 0, 30], [34, -16, 36], [74, -4, 32], [110, 2, 22], [50, 8, 40]] as P3[]) { g.beginPath(); g.ellipse(x + a * k, y + b * k, r * k * 1.3, r * k * 0.5, 0, 0, 7); g.fill(); }
    }, { repeat: true }),
    pool: paint(100, 100, 1, (g) => { const f = g.createRadialGradient(50, 50, 2, 50, 50, 50); f.addColorStop(0, "#ffc46a78"); f.addColorStop(1, "#ffc46a00"); g.fillStyle = f; g.fillRect(0, 0, 100, 100); }),
    garland: paint(560, 74, 2.2, (g) => { // marigolds and mango leaves, hung where you have already been
      for (let i = 0; i <= 14; i++) { const x = 14 + i * 38, y = 13 + Math.sin((i % 7) / 7 * Math.PI) * 12; g.fillStyle = i % 2 ? "#3f7d4e" : "#4f9159"; g.beginPath(); g.moveTo(x - 7, y); g.quadraticCurveTo(x - 9, y + 24, x, y + 44); g.quadraticCurveTo(x + 9, y + 24, x + 7, y); g.fill(); }
      for (let i = 0; i <= 42; i++) { const x = 14 + i * 12.67, y = 11 + Math.sin((i % 21) / 21 * Math.PI) * 13; g.fillStyle = "#c9650f"; dot(g, x, y, 9); g.fillStyle = i % 3 ? "#f29a1f" : "#f7c22e"; dot(g, x, y - 1, 7); g.fillStyle = "#ffffff38"; dot(g, x - 2, y - 3, 2.6); }
    }),
    fairy: paint(560, 40, 2.2, (g) => { g.strokeStyle = "#3b3a32"; g.lineWidth = 1.6; g.beginPath(); for (let k = 0; k < 4; k++) { g.moveTo(k * 140, 4); g.quadraticCurveTo(k * 140 + 70, 46, k * 140 + 140, 4); } g.stroke(); for (let i = 1; i < 28; i++) { const t = (i % 7) / 7, x = i * 20, y = 4 + 42 * 2 * t * (1 - t) + 4; g.fillStyle = "#ffd27a55"; dot(g, x, y, 8); g.fillStyle = ["#ffe9a8", "#ff9f6b", "#ffe9a8", "#9fe3c0"][i % 4]!; dot(g, x, y, 3.6); } }),
    shadow: paint(100, 100, 1, (g) => { const f = g.createRadialGradient(50, 50, 5, 50, 50, 50); f.addColorStop(0, "#0007"); f.addColorStop(1, "#0000"); g.fillStyle = f; g.fillRect(0, 0, 100, 100); }),
    wire: paint(800, 60, 1.4, (g) => { g.strokeStyle = "#2f3638"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 6); g.quadraticCurveTo(400, 96, 800, 6); g.stroke(); }),
    fan: paint(260, 260, 1.4, (g) => { g.translate(130, 130); for (let i = 0; i < 3; i++) { g.rotate(Math.PI * 2 / 3); g.fillStyle = "#f7f4ea"; g.beginPath(); g.roundRect(18, -13, 108, 26, 10); g.fill(); } g.fillStyle = "#8d9698"; dot(g, 0, 0, 24); }),
    bulb: paint(22, 50, 4, (g) => { box(g, "#2f3638", 10, 0, 2, 26); box(g, "#59686e", 7, 22, 8, 8); g.fillStyle = "#fff6cf"; dot(g, 11, 38, 9); }),
    stool: paint(96, 92, 3, (g) => { shape(g, "#a82a1f", 18, 12, 32, 12, 18, 92, 4, 92); shape(g, "#a82a1f", 64, 12, 78, 12, 92, 92, 78, 92); box(g, "#a82a1f", 14, 46, 68, 8); g.fillStyle = "#cf3d30"; g.beginPath(); g.roundRect(8, 0, 80, 17, 7); g.fill(); }),
    tree: paint(560, 1000, 0.9, (g) => {
      if (!local.palms) { // Bengaluru: a rain tree with a wide crown
        shape(g, "#7b6650", 246, 1000, 262, 480, 170, 330, 190, 318, 282, 420, 340, 290, 360, 300, 312, 470, 322, 1000);
        for (let i = 0; i < 26; i++) { g.fillStyle = ["#4c7f43", "#5b9050", "#6ca25f"][i % 3]!; dot(g, 90 + (i * 113) % 375, 330 - (i * 67) % 210, 62 + (i * 29) % 24); }
        return;
      }
      g.lineCap = "round"; for (let i = 0; i < 40; i++) { const t = i / 40; g.lineWidth = 34 - t * 14; g.strokeStyle = i % 2 ? "#8a7457" : "#9a8465"; line(g, 250 + 46 * t * t, 1000 - t * 760, 250 + 46 * (t + 0.025) ** 2, 1000 - (t + 0.025) * 760); }
      const cx = 297, cy = 236; for (let i = 0; i < 13; i++) { const a = -Math.PI + (i / 12) * Math.PI * 1.02 + 0.02, L = 220 + (i % 3) * 22, ex = cx + Math.cos(a) * L, ey = cy + Math.sin(a) * L * 0.72 + 90, mx = cx + Math.cos(a) * L * 0.62, my = cy + Math.sin(a) * L * 0.95 - 36; g.fillStyle = ["#3f7d4e", "#4f9159", "#61a066"][i % 3]!; g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(mx, my - 24, ex, ey); g.quadraticCurveTo(mx, my + 40, cx, cy + 8); g.fill(); }
      g.fillStyle = "#c98a2e"; dot(g, 276, 252, 17); dot(g, 300, 264, 17); dot(g, 322, 250, 17);
    }),
    lane: paint(500, 900, 0.8, (g) => { // houses and trees at the back of the side lane
      g.fillStyle = "#6fa477"; dot(g, 60, 380, 120); dot(g, 430, 350, 140); dot(g, 250, 420, 130);
      box(g, ml ? "#efe3c8" : "#d9c4b0", 120, 470, 270, 430);
      if (ml) shape(g, "#b05c40", 90, 480, 255, 380, 420, 480); else { box(g, "#c4ab94", 108, 452, 294, 22); box(g, "#2f3b40", 300, 396, 60, 56); }
      pane(g, 210, 560, 90, 110, "#5f97b3"); box(g, "#8c5a3c", 225, 730, 70, 170);
      g.fillStyle = "#4f8f5c"; dot(g, 20, 800, 110); dot(g, 480, 790, 120);
    }),
    far: paint(3000, 1100, 0.5, (g) => { for (let i = 0; i < 34; i++) { const h = 180 + (i * 97) % 330; box(g, ["#bcd2d6", "#c9d9da", "#b3cbcd"][i % 3]!, (i * 211) % 3000, 1100 - h, 170, h); } g.fillStyle = "#a5c6b4"; for (let i = 0; i < 40; i++) dot(g, (i * 137) % 3000, 1010 - (i * 41) % 160, 90); }),
    garden: paint(2600, 900, 0.7, (g) => { // compound wall with trees behind it
      leafy(g, 2600, 520, 34, 90); box(g, "#e4dfcf", 0, 560, 2600, 340); box(g, "#c9c3b2", 0, 548, 2600, 22);
      for (let i = 0; i < 90; i++) shade(g, (i * 97) % 2600, 570, 12 + (i * 7) % 20, 40 + (i * 53) % 150, [[0, "#3b3a3238"], [1, "#3b3a3200"]]);
      for (let x = 0; x < 2600; x += 325) box(g, "#d3cdbc", x, 548, 26, 352);
    }),
    autoSide: upload(autoArt),
    autoFront: paint(150, 190, 3, (g) => {
      g.fillStyle = "#e8b92e"; g.beginPath(); g.roundRect(12, 6, 126, 100, [40, 40, 6, 6]); g.fill(); g.fillStyle = "#8fb0ba"; g.beginPath(); g.roundRect(24, 30, 102, 62, 8); g.fill(); g.strokeStyle = "#fff6"; g.lineWidth = 7; line(g, 44, 84, 66, 38);
      shape(g, auto, 10, 98, 140, 98, 146, 162, 4, 162); box(g, "#e8b92e", 8, 112, 134, 6); g.fillStyle = "#fff6d8"; dot(g, 75, 136, 15); box(g, "#15191a", 64, 150, 22, 40); box(g, "#15191a", 8, 160, 18, 28); box(g, "#15191a", 124, 160, 18, 28);
    }),
  };

  /* ---------- where everything stands ---------- */
  // Two surfaces in exactly the same place flicker, so floors sit 1 above the ground and yards get extra room.
  const at = {} as Record<PlaceId, number>;
  let X = 0, LANE = 0;
  const yards = ORDER.filter((id) => "yard" in lookAt(id)), laneAfter = ORDER.includes("medical") ? "medical" : ORDER[1];
  const PAD = yards[0] === "auto" ? 340 : 120; // the waiting autos stand to the left and right of the first one
  for (const id of ORDER) { if (id === yards[0]) X += PAD; at[id] = X; X += 800; if (id === "auto" && id === yards.at(-1)) X += 240; if (yards.slice(0, -1).includes(id)) X += 380; if (id === laneAfter) { LANE = X; X += 360; } }
  const END = X, YARD = yards.length ? at[yards[0]!] - PAD : 0, YARD_END = yards.length ? at[yards.at(-1)!] + (yards.at(-1) === "auto" ? 1040 : 800) : 0;
  const street: Quad[] = [], blocks: Block[] = [], shops: Shop[] = [];
  const W0 = -4200, W1 = END + 4200, span = W1 - W0;
  street.push(flat(T.road, W0, span, ROAD, -1700, KERB, { u: span / 600 }), flat(T.pave, W0, span, PAVE, KERB, 0, { u: span / 200 }), face(T.kerb, W0, PAVE, span, ROAD - PAVE, KERB, { u: span / 160 }));
  for (const x of [W0 + 200, W1 - 200]) street.push(wing(T.far, x, -450, 1100, -3000, 3000));
  street.push(flat(T.pave, LANE, 360, PAVE - 1, 0, 1010, { u: 2, v: 5, light: 0.96 }), face(T.lane, LANE - 70, -274, 500, 900, 1000));
  const ground = (tex: WebGLTexture, x: number, w: number) => street.push(flat(tex, x - 900, w + 1800, PAVE, 701, 1500, { u: (w + 1800) / 400, v: 2 }), flat(tex, x, w, PAVE, 0, 701, { u: w / 400, v: 1.75 }));
  const wall = (x: number, w: number) => street.push(face(T.garden, x, PAVE - 900, w, 900, 1300, { u: w / 2600 }));
  if (ORDER.includes("metro")) { // the line runs above the whole street, and the platforms stand over the station entrance
    const x = at.metro - 3600, w = 9600, top = PAVE - 1340;
    const track = paint(800, 1340, 0.5, (g) => {
      box(g, "#b9bdb8", 355, 420, 90, 920); shape(g, "#a9aea9", 265, 420, 535, 420, 445, 520, 355, 520); box(g, "#0001", 420, 420, 25, 920);
      box(g, "#c9ccc6", 0, 340, 800, 84); box(g, "#a4a9a4", 0, 412, 800, 12); box(g, "#e3e6e1", 0, 340, 800, 10);
    }, { repeat: true });
    const train = paint(1236, 140, 0.7, (g) => { for (let i = 0; i < 3; i++) { const x = i * 412; g.fillStyle = "#dfe4e6"; g.beginPath(); g.roundRect(x, 0, 404, 136, [14, 14, 4, 4]); g.fill(); box(g, "#c4281c", x, 96, 404, 14); for (let k = 0; k < 6; k++) box(g, k % 3 === 1 ? "#bfc8cb" : "#4d626c", x + 20 + k * 62, k % 3 === 1 ? 20 : 30, 50, k % 3 === 1 ? 74 : 46); } });
    const platforms = paint(3000, 700, 0.55, (g) => {
      g.fillStyle = "#8d9ca3"; g.beginPath(); g.moveTo(0, 190); g.quadraticCurveTo(1500, -80, 3000, 190); g.lineTo(3000, 226); g.quadraticCurveTo(1500, -30, 0, 226); g.fill(); // curved roof
      g.strokeStyle = "#dfe5e7"; g.lineWidth = 8; g.beginPath(); g.moveTo(0, 190); g.quadraticCurveTo(1500, -80, 3000, 190); g.stroke();
      for (let i = 0; i < 13; i++) { const u = (110 + i * 232) / 3000, y = 208 - 268 * 2 * u * (1 - u); box(g, "#a3afb3", u * 3000, y, 14, 420 - y); }
      box(g, "#d3d9d9", 0, 392, 3000, 70); box(g, "#f2c230", 0, 392, 3000, 9);
      box(g, "#c9ccc6", 0, 462, 3000, 34); shade(g, 0, 496, 3000, 170, [[0, "#7fa3b1"], [1, "#a9c6cf"]]); // glass hall under the platforms
      for (let i = 0; i <= 30; i++) box(g, "#e6eaea", i * 100 - 4, 496, 8, 170); box(g, "#e6eaea", 0, 574, 3000, 7); box(g, "#b0b7b5", 0, 662, 3000, 26);
      for (const x of [560, 2440]) { g.fillStyle = "#c4281c"; dot(g, x, 578, 62); g.fillStyle = "#fff"; g.font = '700 82px "Alte Haas"'; g.textAlign = "center"; g.fillText("M", x, 607); }
    });
    street.push(face(track, x, top, w, 1340, 1262, { u: w / 800 }), face(train, at.metro + 640, top + 226, 1236, 140, 1258), face(train, at.metro + 3500, top + 206, 1236, 140, 1258), face(platforms, at.metro - 900, top - 50, 3000, 700, 1252));
  }
  for (const id of ORDER) if ("booth" in lookAt(id)) { // 1 lower at the back, so it never shares a surface with the market next door
    street.push(flat(T.pave, at[id] - 900, 2600, PAVE + 1, 701, 1500, { u: 13, v: 4 }), flat(T.pave, at[id], 800, PAVE, 0, 701, { u: 4, v: 3.5 })); wall(at[id] - 900, 2600);
  }
  for (const id of ORDER) if ("open" in lookAt(id) && id !== "fruit" && id !== "vegetable") {
    if (id === "bangles") street.push(face(paint(1100, 1500, 0.8, (g) => { // the lane of bangle shops starts beside Charminar
      const stone = "#e3cfa4", dark = "#cbb384", shut = "#8a7450", arch = (x: number, y: number, w: number, h: number) => { g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + h * 0.42); g.quadraticCurveTo(x + w * 0.08, y + h * 0.14, x + w / 2, y); g.quadraticCurveTo(x + w * 0.92, y + h * 0.14, x + w, y + h * 0.42); g.lineTo(x + w, y + h); g.fill(); };
      box(g, stone, 190, 640, 720, 860); g.fillStyle = shut; arch(330, 860, 440, 640); g.fillStyle = "#d4e7ec"; arch(370, 910, 360, 590);
      box(g, dark, 170, 780, 760, 16); box(g, dark, 170, 630, 760, 20); g.fillStyle = shut; for (let i = 0; i < 9; i++) arch(214 + i * 76, 672, 52, 96); box(g, dark, 230, 560, 640, 72); g.fillStyle = shut; for (let i = 0; i < 11; i++) arch(246 + i * 56, 574, 36, 54);
      for (const x of [130, 850]) { box(g, stone, x, 200, 120, 1300); box(g, "#0001", x + 78, 200, 42, 1300); for (const y of [330, 520, 700, 960]) { box(g, dark, x - 18, y, 156, 24); box(g, stone, x - 10, y - 26, 140, 26); } g.fillStyle = shut; for (const y of [226, 400, 590]) { arch(x + 18, y, 34, 70); arch(x + 66, y, 34, 70); } g.fillStyle = stone; g.beginPath(); g.moveTo(x - 6, 200); g.bezierCurveTo(x - 20, 110, x + 40, 90, x + 60, 30); g.bezierCurveTo(x + 80, 90, x + 140, 110, x + 126, 200); g.fill(); box(g, dark, x - 14, 194, 148, 14); box(g, "#b5862a", x + 57, 4, 6, 34); }
    }), at[id] - 315, PAVE - 1950, 1430, 1950, 1290));
    if (id === "sundal" || id === "fish") { // the beach, with fishing boats pulled up on the sand
      ground(T.sand, at[id], 800);
      if (id === "fish") street.push(face(paint(3400, 700, 0.5, (g) => {
        shade(g, 0, 250, 3400, 300, [[0, "#6fb0c4"], [1, "#3f93ad"]]); g.strokeStyle = "#ffffffb0"; g.lineWidth = 7; for (let i = 0; i < 26; i++) { const y = 300 + (i * 67) % 210, x = (i * 397) % 3300; line(g, x, y, x + 90 + (i * 31) % 120, y); } g.lineWidth = 16; line(g, 0, 552, 3400, 552); box(g, "#e3cb9a", 0, 558, 3400, 142);
        for (const [x, c, d] of [[420, "#2a6fb8", "#f2c230"], [1180, "#c4281c", "#fff"], [1760, "#2f8a4e", "#f2c230"], [2560, "#d9739a", "#2a6fb8"]] as const) { shape(g, c, x, 520, x + 400, 500, x + 330, 610, x + 70, 610); g.strokeStyle = d; g.lineWidth = 14; line(g, x + 14, 540, x + 384, 522); g.strokeStyle = "#6b5442"; g.lineWidth = 9; line(g, x + 200, 512, x + 200, 380); shape(g, d, x + 204, 384, x + 270, 402, x + 204, 422); }
      }), at[id] - 900, PAVE - 700, 3400, 700, 1300));
      continue;
    }
    ground(T.earth, at[id], 800); wall(at[id] - 900, 2600);
  }
  // Buses, autos and cars pull off the road here, over a ramp.
  if (yards.length) {
  ground(T.tarmac, YARD, YARD_END - YARD);
  for (let x = YARD - 900; x < YARD_END + 900; x += 1500) wall(x, 1500);
  street.push(flat(T.tarmac, YARD, YARD_END - YARD, PAVE - 1, KERB, 0, { u: 6, v: 0.5 }), quad(T.tarmac, [[YARD, PAVE - 1, KERB], [YARD_END, PAVE - 1, KERB], [YARD_END, ROAD - 1, KERB - 150], [YARD, ROAD - 1, KERB - 150]], { u: 6, v: 0.4, light: 0.95 }));
  }

  function facade({ wall, top, roof, trim }: Extract<Look, { wall: string }>, open: boolean) {
    return paint(800, PAVE - top, 1.25, (g) => {
      box(g, wall, 0, top, 800, PAVE - top);
      for (let i = 0; i < 26; i++) shade(g, (i * 197) % 800, top, 5 + (i * 7) % 16, 40 + (i * 53) % 130, [[0, "#3b3a3216"], [1, "#3b3a3200"]]); // rain marks under the parapet
      box(g, "#00000010", 0, top, 3, PAVE - top); box(g, "#00000022", 797, top, 3, PAVE - top);
      shape(g, "#fff3d41f", 0, top, 520, top, 160, PAVE, 0, PAVE); shade(g, 640, top, 160, PAVE - top, [[0, "#1b2a3a00"], [1, "#1b2a3a1c"]], false); // sun from the left
      if (roof === "tile") {
        for (let r = 0; r < 5; r++) for (let i = -1; i < 25; i++) { g.fillStyle = (i * 5 + r * 3) % 4 ? "#bd6748" : "#a9563b"; g.beginPath(); g.roundRect(i * 34 + (r % 2) * 17, top + r * 24, 33, 30, [0, 0, 15, 15]); g.fill(); g.strokeStyle = "#7c3a27"; g.lineWidth = 2; g.stroke(); }
        shade(g, 0, top + 124, 800, 26, [[0, "#0005"], [1, "#0000"]]);
      } else { box(g, "#fff8", 0, top, 800, 16); box(g, "#0002", 0, top + 16, 800, 6); box(g, trim, 0, top + 34, 800, 8); }
      const wy = Math.max(top + 86, -210) + (roof === "tile" ? 60 : 0), wh = Math.min(130, -40 - wy);
      if (roof === "balcony") {
        shade(g, 300, wy - 10, 200, 200, [[0, "#26343a"], [1, "#5d7480"]]); box(g, trim, 318, wy + 6, 76, 190); box(g, trim, 406, wy + 6, 76, 190); g.strokeStyle = "#0003"; g.lineWidth = 4; g.strokeRect(328, wy + 18, 56, 70); g.strokeRect(416, wy + 18, 56, 70);
        pane(g, 110, wy, 100, wh, trim); pane(g, 590, wy, 100, wh, trim);
      } else for (const x of [120, 350, 580]) pane(g, x, wy, 100, wh, trim);
      if (roof === "flat") { const x = 482, y = wy + wh - 30; box(g, "#eef1f0", x, y, 62, 42); g.strokeStyle = "#9aa6aa"; g.lineWidth = 3; g.strokeRect(x, y, 62, 42); g.beginPath(); g.arc(x + 24, y + 21, 14, 0, 7); g.stroke(); }
      shade(g, 0, 34, 800, 60, [[0, "#0000003d"], [1, "#0000"]]); // shade of the ledge
      box(g, "#0000001c", 118, 66, 580, 176); box(g, "#00000018", 0, PAVE - 46, 800, 46);
      if (open) { box(g, "#6d7a7d", 118, 228, 564, PAVE); g.clearRect(130, 238, 540, 400); }
      else { box(g, "#59686e", 118, 228, 564, 400); for (let y = 238; y < PAVE; y += 17) { box(g, trim, 130, y, 540, 17); box(g, "#ffffff40", 130, y, 540, 4); box(g, "#0003", 130, y + 14, 540, 3); } }
    }, { y: top });
  }
  const pots = paint(800, 90, 1.4, (g) => { // plants people keep on the ledge over the shop
    for (const [i, x] of [40, 96, 690, 742].entries()) { g.fillStyle = ["#4f8f5c", "#6aa05a", "#3f7d4e", "#5f9a68"][i]!; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(x + 17 + (k - 2.5) * 8, 40 - (k % 3) * 9, 8, 21, (k - 2.5) * 0.35, 0, 7); g.fill(); } if (i % 3 === 0) { g.fillStyle = "#d9487a"; for (let k = 0; k < 5; k++) dot(g, x + k * 9, 18 + (k * 17) % 26, 4.5); } shape(g, i % 2 ? "#a9563b" : "#c4714c", x, 56, x + 34, 56, x + 29, 90, x + 5, 90); box(g, "#0000001c", x, 56, 34, 6); }
  });
  const building = (x: number, look: Extract<Look, { wall: string }>, open: boolean): Quad[] => {
    const h = PAVE - look.top, side = solid(look.wall);
    return [...(open ? [face(pots, x, -72, 800, 90, -40)] : []), wing(side, x, look.top, h, 0, 700, { light: 0.8 }), wing(side, x + 800, look.top, h, 0, 700, { light: 0.86 }), face(facade(look, open), x, look.top, 800, h, 0),
      flat(T.under, x, 800, 34, -70, 0), face(T.ledge, x, 18, 800, 16, -70), wing(T.ledge, x, 18, 16, -70, 0, { light: 0.85 }), wing(T.ledge, x + 800, 18, 16, -70, 0, { light: 0.85 })];
  };

  /* ---------- one place ---------- */
  const FACE = [350, 326, 100, 80] as const; // the part of a head that moves
  async function build(id: PlaceId) {
    const x = at[id], look = lookAt(id), art = shopIn(city, id), colours = lookOf(id, city), words = placeIn(city, id).sign, k = Q;
    const draw = (node: ReactNode, frame: number[], scale: number) => image(node, frame, scale * k, colours);
    const stall = "open" in look ? look.open : null, yard = "yard" in look;
    const inside = await draw(id === "bus" ? <BusCabin /> : id === "petrol" ? <PumpOffice /> : art?.inside ?? <><path d="M130 338h166M504 338h166M130 430h166M504 430h166" stroke="#6b5442" strokeWidth="8" />{[268, 360].map((y, r) => [142, 196, 250, 506, 560, 614].map((gx, i) => <g key={gx + y} transform={`translate(${gx} ${y})`}><Good form="jar" i={(i + r * 2) % 6} /></g>))}</>, [130, 238, 540, 272], 2);
    const front = id === "auto" ? null : upload(await draw(
      id === "bus" ? <BusRail /> : id === "petrol" ? <Car />
        : <>{art?.front ?? (stall ? <Cart /> : <Counter />)}{!art?.front && (stall ? <Kettle /> : <CoffeeFilter />)}{id !== "bank" && id !== "metro" && <PayStand />}</>, [80, 380, 640, 256], 2.4));
    const person = upload(await draw(<Person place={id} city={city} live />, [296, 260, 208, 264], 3.6));
    const served = art?.served ? art.served : yard ? null : stall ? <TeaGlass /> : <CoffeeTumbler />;
    const order = served && upload(await draw(served, [420, 400, 160, 124], 2.4));
    const sides = art?.side ? [upload(await draw(art.side, [0, 230, 110, 410], 1.6)), upload(await draw(art.side, [690, 230, 110, 410], 1.6))] : [];

    const pad = document.createElement("canvas"); pad.width = 500; pad.height = 400;
    const live = newFace(faceOf(id, city)); drawFace(pad.getContext("2d")!, live);
    const faceTex = upload(pad);
    const daylight = !("wall" in look), I = { inside: !daylight, glow: true };
    const q: Quad[] = [];
    const shop: Shop = { id, x, mid: x + 400, face: live, canvas: pad, faceTex, served: false, waist: 524, size: 1, repaint: () => {} };

    // The board and the small one that hangs across the pavement.
    const board = ({ text, en = "", lit = true, whole, below }: Writing, ink = 1) => sheet(548, 172, 2.6, (g) => {
      box(g, lit ? colours.board : "#dfe4e3", 0, 0, 548, 172); g.strokeStyle = lit ? colours.letter : "#a9b4b5"; g.lineWidth = 4;
      const style = lit && !below ? local.board : "frame", strip = style === "band";
      if (strip) { box(g, colours.letter, 0, 120, 548, 52); box(g, colours.letter, 0, 0, 548, 8); }
      else if (style === "painted") { box(g, colours.en, 0, 0, 548, 9); box(g, colours.en, 0, 163, 548, 9); box(g, colours.letter, 0, 9, 548, 4); box(g, colours.letter, 0, 159, 548, 4); }
      else if (style === "bulbs") { g.beginPath(); g.roundRect(17, 17, 514, 138, 16); g.stroke(); g.fillStyle = "#fff3b8"; for (let i = 0; i < 23; i++) for (const y of [8.500, 163.500]) dot(g, 10 + i * 24, y, 4); for (let i = 1; i < 6; i++) for (const x of [10, 538]) dot(g, x, 8.500 + i * 25.800, 4); }
      else g.strokeRect(8, 8, 532, 156);
      if (style === "painted") { g.globalAlpha = ink * 0.35; lettering(g, font, text, 48, 31, 460, 84, "#000", whole); }
      g.globalAlpha = ink; lettering(g, font, text, 44, below ? 20 : strip ? 23 : 27, 460, below ? 90 : strip ? 80 : 84, lit ? colours.letter : "#56646a", whole); g.globalAlpha = 1;
      if (below?.[0]?.t) { // the word this letter is from, with its piece picked out
        g.font = `600 30px ${font}`; g.textAlign = "center"; const wide = below.map((b) => g.measureText(b.t).width + 18), all = wide.reduce((a, b) => a + b), k = Math.min(1, 490 / all);
        g.translate(274 - all * k / 2, 141); g.scale(k, k); let bx = 0;
        below.forEach((b, i) => { if (b.on) { g.fillStyle = colours.letter; g.beginPath(); g.roundRect(bx, -20, wide[i]!, 38, 7); g.fill(); } g.globalAlpha = b.on ? 1 : 0.6; g.fillStyle = b.on ? colours.board : colours.letter; g.fillText(b.t, bx + wide[i]! / 2, 8); g.globalAlpha = 1; bx += wide[i]!; });
      } else below?.forEach((b, i) => { g.globalAlpha = b.on ? 1 : 0.25; box(g, colours.letter, 274 + (i - below.length / 2) * 42 + 5, 136, 32, 6); g.globalAlpha = 1; });
      g.font = '700 23px "Alte Haas"'; g.letterSpacing = "1.5px"; g.fillStyle = strip ? colours.board : colours.en; g.textAlign = "center"; g.fillText(en, 274, strip ? 155 : 144);
    });
    const sign = upload(board({ text: words[0], en: words[1].toUpperCase() }));
    shop.repaint = (w, ink) => { gl.bindTexture(gl.TEXTURE_2D, sign); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, board(w, ink)); gl.generateMipmap(gl.TEXTURE_2D); };
    const flag = paint(130, 116, 2.4, (g) => { box(g, colours.letter, 0, 0, 130, 116); box(g, colours.board, 5, 5, 120, 106); const rows = words[0].split(" "), h = rows.length > 1 ? 88 / rows.length : 60; rows.forEach((r, i) => lettering(g, font, r, 16, rows.length > 1 ? 14 + i * h + 4 : 28, 98, rows.length > 1 ? h - 8 : 60, colours.letter)); });

    const solidPoles = (color: string) => [112, 674].map((d) => face(solid(color), x + d, 40, 14, PAVE - 40, -12));
    const personAt = (z: number) => q.push({ ...face(person, x + 296, 260, 208, 264, z, I), sway: shop }, { ...face(faceTex, x + FACE[0], FACE[1], FACE[2], FACE[3], z - 1, I), sway: shop });
    const counterAt = (z: number, top?: string) => {
      if (top) q.push(flat(solid(top), x + 96, 608, 508, z + 1, z + 97, { ...I, light: 0.92 }));
      q.push(flat(T.shadow, x + 60, 680, PAVE - 2, z - 60, z + 60, I)); if (front) q.push(face(front, x + 80, 380, 640, 256, z, I));
      if (order) q.push(face(order, x + 420, 400, 160, 124, z - 1, { ...I, when: () => shop.served }));
    };
    const top = { fruit: "#8a6239", vegetable: "#b98a55", flowers: "#a87a48", books: "#b98a55", kirana: "#b98a55", bangles: "#e6c9a0", sundal: "#e6d2a8" }[id as string] ?? "#dfe5e6";
    const poles = (z = -14) => [112, 688].map((d) => post(T.pole, x + d, 40, 15, PAVE - 40, z));

    if (stall) {
      const cloth = paint(720, 700, 0.9, (g) => { box(g, stall[0], 0, 0, 720, 700); for (let i = 0; i < 6; i++) box(g, stall[1], i * 120, 0, 60, 700); g.strokeStyle = "#0002"; g.lineWidth = 3; for (const y of [175, 350, 525]) line(g, 0, y, 720, y); shade(g, 0, 0, 720, 700, [[0, "#0003"], [0.6, "#0000"], [1, "#ffffff30"]]); });
      const hem = paint(720, 34, 1.6, (g) => { g.fillStyle = stall[0]; g.beginPath(); g.moveTo(0, 0); g.lineTo(720, 0); g.lineTo(720, 20); for (let i = 6; i > 0; i--) g.quadraticCurveTo(i * 120 - 60, 44, i * 120 - 120, 18); g.fill(); });
      const rack = paint(560, 380, 1.7, (g) => { for (const u of [0, 166, 386, 552]) box(g, "#6b5442", u, 0, 9, 380); g.drawImage(inside, 10, 0, 540, 272); });
      q.push(flat(T.shadow, x - 60, 920, PAVE - 2, -80, 900), face(rack, x + 120, 246, 560, 380, 690), post(T.pole, x + 82, 232, 13, PAVE - 232, 720), post(T.pole, x + 718, 232, 13, PAVE - 232, 720),
        quad(cloth, [[x + 40, 236, 760], [x + 760, 236, 760], [x + 760, 214, -24], [x + 40, 214, -24]], { light: 0.96 }), face(hem, x + 40, 236, 720, 34, 760), post(T.bulb, x + 400, 216, 22, 50, 420, { glow: true }));
      personAt(610); counterAt(499, top); q.push(...poles());
    } else if (id === "bus") {
      const [body, band, deck] = local.bus, skin = solid(body), cabin = "#e6e2d2";
      const back = paint(860, 336, 1.7, (g) => { box(g, cabin, 0, 0, 860, 336); g.drawImage(inside, 160, 0, 540, 272); for (const dx of [-540, 540]) g.drawImage(inside, 160 + dx, 0, 540, 272); box(g, "#0002", 0, 272, 860, 64); });
      const floor = paint(200, 200, 1, (g) => { box(g, "#7b858a", 0, 0, 200, 200); g.strokeStyle = "#6a7478"; g.lineWidth = 3; for (let i = 10; i < 200; i += 20) line(g, 0, i, 200, i); }, { repeat: true });
      const nose = paint(700, 370, 1, (g) => { box(g, body, 0, 0, 700, 336); box(g, "#1c2224", 90, 14, 520, 60); lettering(g, font, placeIn(city, "bus").words[0]![0], 110, 24, 480, 40, "#ffbe3d"); shade(g, 60, 90, 580, 130, [[0, "#a9c6cf"], [1, "#7f9fab"]]); box(g, body, 344, 90, 12, 130); box(g, band, 0, 236, 700, 30); g.fillStyle = "#fff6d8"; dot(g, 80, 296, 20); dot(g, 620, 296, 20); box(g, "#23292b", 40, 330, 90, 40); box(g, "#23292b", 570, 330, 90, 40); });
      q.push(flat(T.shadow, x - 90, 1000, PAVE - 2, -20, 860), flat(floor, x - 20, 860, 596, 62, 760, { u: 4, v: 3 }), flat(solid("#f1eee2"), x - 20, 860, 252, 62, 760, { light: 0.94 }), face(back, x - 20, 250, 860, 336, 758));
      personAt(610); counterAt(520);
      q.push(flat(solid(deck), x - 20, 860, 250, 60, 760), wing(solid(cabin), x - 18, 252, 344, 64, 758, { light: 0.9 }), wing(solid(cabin), x + 838, 252, 344, 64, 758, { light: 0.9 }), wing(skin, x - 20, 250, 336, 60, 760, { light: 0.82 }), wing(nose, x + 840, 250, 370, 60, 760, { light: 0.94 }),
        face(upload(await draw(<BusSide body={body} band={band} />, [-22, 246, 864, 392], 1.8)), x - 22, 246, 864, 392, 60), ...poles());
    } else if (id === "auto") {
      const open = upload(await draw(<AutoFront body={local.auto} open />, [170, 240, 460, 396], 2.2)), shut = upload(await draw(<AutoFront body={local.auto} />, [170, 240, 460, 396], 1.6)), hood = solid("#d9aa22"), back = solid("#3a3330");
      for (const [dx, z, tex] of [[-430, 640, shut], [430, 700, shut], [0, 440, open]] as const) {
        const l = x + dx + 214, far = z + 420;
        q.push(flat(T.shadow, l - 50, 472, PAVE - 2, z - 40, far + 60), face(back, l, 262, 372, 340, far), wing(hood, l, 276, 230, z, far, { light: 0.84 }), wing(hood, l + 372, 276, 230, z, far, { light: 0.9 }), flat(hood, l + 20, 332, 250, z, far, { light: 0.97 }));
        if (tex === open) { q.push(face(solid("#6b3a30"), x + 262, 400, 276, 130, 800)); personAt(610); }
        q.push(face(tex, x + dx + 170, 240, 460, 396, z));
      }
      q.push(...poles());
    } else if (id === "petrol") {
      const office = paint(1100, 400, 1.6, (g) => { box(g, "#d5dcdc", 0, 0, 1100, 400); box(g, "#c4281c", 0, 0, 1100, 40); g.drawImage(inside, 110, 0, 880, 400); });
      const island = solid("#d8d4c6");
      q.push(face(office, x - 150, 226, 1100, 400, 1000), flat(solid("#eef2f2"), x - 10, 820, 236, -20, 900, { light: 0.93 }), face(solid("#c4281c"), x - 10, 218, 820, 20, -22));
      for (const z of [180, 520]) q.push(flat(T.tube, x + 260, 280, 238, z, z + 26, { glow: true }));
      for (const [px, pz] of [[60, 820], [740, 820], [60, 40], [740, 40]] as const) q.push(post(solid("#dfe5e6"), x + px, 236, 26, PAVE - 236, pz));
      const pump = (fill: string) => draw(<Pump x={0} fill={fill} />, [0, 300, 120, 300], 2.4).then((i) => upload(i));
      const red = await pump("#c4281c"), blue = await pump("#1f4e79");
      for (const [px, pz, tex] of [[60, 700, red], [610, 700, blue], [120, 560, red], [560, 560, blue]] as const) q.push(flat(island, x + px - 30, 180, PAVE - 14, pz - 60, pz + 90), face(island, x + px - 30, PAVE - 14, 180, 14, pz - 60, { light: 0.85 }), wing(solid("#cdd5d6"), x + (px < 400 ? px + 120 : px), 306, 300, pz, pz + 60, { light: 0.85 }), face(tex, x + px, 306, 120, 306, pz));
      personAt(610); counterAt(450); q.push(...poles());
    } else if ("station" in look) { // an open entrance: canopy, gates, escalators up to the platforms, and a ticket booth in the middle
      const steel = "#e9edee", W = 860;
      const tiles = paint(W, 1290, 0.9, (g) => { box(g, "#bfc1bb", 0, 0, W, 1290); for (let i = 0; i < 11; i++) for (let j = 0; j < 17; j++) box(g, (i + j) % 2 ? "#cfd0ca" : "#d8d9d3", i * 80, j * 80, 78, 78); box(g, "#e3b23a", 382, 620, 36, 670); g.fillStyle = "#c99a28"; for (let y = 628; y < 1290; y += 18) for (let k = 0; k < 3; k++) dot(g, 389 + k * 11, y, 3); });
      const tactile = paint(36, 190, 2, (g) => { box(g, "#e3b23a", 0, 0, 36, 190); g.fillStyle = "#c99a28"; for (let y = 8; y < 190; y += 18) for (let c = 0; c < 3; c++) dot(g, 7 + c * 11, y, 3); });
      const lines = ["#c4281c", "#f2c230", "#2a6fb8", "#6b4a9a", "#2f8a4e"], map = (g: Pen, mx: number, my: number, k: number) => {
        g.save(); g.translate(mx, my); g.scale(k, k); box(g, "#9fb2ba", -4, -4, 208, 158); box(g, "#fff", 0, 0, 200, 150); g.lineWidth = 7; g.lineJoin = g.lineCap = "round";
        [[14, 40, 70, 28, 186, 40], [40, 12, 40, 70, 96, 110, 96, 138], [14, 116, 80, 116, 150, 60, 186, 60], [70, 14, 150, 50, 150, 138], [20, 90, 100, 90, 186, 116]].forEach((at, i) => { g.strokeStyle = lines[i]!; line(g, ...at); });
        for (const [a, b] of [[40, 34], [96, 104], [150, 60], [70, 28]] as const) { g.fillStyle = "#26343a"; dot(g, a, b, 8); g.fillStyle = "#fff"; dot(g, a, b, 5); } g.restore();
      };
      const tiled = (w: number, draw: (g: Pen) => void) => paint(w, 390, 1.1, (g) => { box(g, "#dfe4e4", 0, 0, w, 390); g.strokeStyle = "#c9d1d2"; g.lineWidth = 2; for (let u = 0; u < w; u += 65) line(g, u, 0, u, 390); for (let v = 0; v < 390; v += 65) line(g, 0, v, w, v); lines.slice(0, 3).forEach((c, i) => box(g, c, 0, 300 + i * 9, w, 9)); draw(g); shade(g, 0, 0, w, 60, [[0, "#0003"], [1, "#0000"]]); });
      const far = tiled(W, (g) => { for (const u of [10, 716]) box(g, "#3a474c", u - 4, 0, 128, 110); map(g, 190, 60, 1.1); map(g, 460, 60, 1.1); });
      const near = tiled(1000, (g) => { map(g, 90, 70, 1.2); map(g, 420, 70, 1.2); map(g, 720, 70, 1.2); });
      const steps = paint(120, 520, 1, (g) => { for (let i = 0; i < 26; i++) { box(g, "#6f7b80", 0, i * 20, 120, 20); box(g, "#4b565b", 0, i * 20 + 13, 120, 7); box(g, "#e3b23a", 0, i * 20 + 11, 120, 2.500); } });
      const gates = paint(140, 130, 3, (g) => { for (const [i, u] of [4, 57, 110].entries()) { box(g, "#c3ccd0", u, 18, 26, 112); box(g, "#eef1f2", u, 18, 26, 12); box(g, "#20292c", u + 4, 36, 18, 14); g.strokeStyle = i === 1 ? "#e0503f" : "#5fd08a"; g.lineWidth = 3; line(g, u + 8, 43, u + 18, 43); box(g, "#c4281c", u, 66, 26, 7); if (i < 2) { shape(g, "#c4281cd0", u + 26, 62, u + 38, 68, u + 38, 104, u + 26, 110); shape(g, "#c4281cd0", u + 53, 62, u + 41, 68, u + 41, 104, u + 53, 110); } } });
      const booth = paint(560, 380, 1.7, (g) => { box(g, "#dfe5e8", 0, 0, 560, 380); g.drawImage(inside, 10, 30, 540, 272); });
      const head = paint(600, 44, 2, (g) => { box(g, "#26343a", 0, 0, 600, 44); box(g, "#f2c230", 0, 40, 600, 4); lettering(g, font, "टिकट", 190, 9, 100, 22, "#fff"); g.font = '700 21px "Alte Haas"'; g.letterSpacing = "1.500px"; g.textAlign = "left"; g.fillStyle = "#f2c230"; g.fillText("TICKETS", 304, 29); });
      const glass = paint(190, 380, 1, (g) => { box(g, "#bfdde62e", 0, 0, 190, 380); box(g, "#8fa5ae", 0, 0, 7, 380); box(g, "#8fa5ae", 183, 0, 7, 380); box(g, "#dfe5e8", 0, 262, 190, 118); });
      const fascia = paint(W + 30, 24, 1.4, (g) => { box(g, steel, 0, 0, W + 30, 24); lines.slice(0, 3).forEach((c, i) => box(g, c, 0, 9 + i * 5, W + 30, 5)); });
      const round = paint(52, 400, 1.4, (g) => shade(g, 0, 0, 52, 400, [[0, "#9ba6a9"], [0.35, "#eef1f1"], [1, "#8b979b"]], false));
      const totem = paint(96, 330, 2.4, (g) => { g.fillStyle = "#26343a"; g.beginPath(); g.roundRect(0, 0, 96, 330, 8); g.fill(); g.fillStyle = "#c4281c"; dot(g, 48, 52, 36); g.fillStyle = "#fff"; g.font = '700 48px "Alte Haas"'; g.textAlign = "center"; g.fillText("M", 48, 69); lines.forEach((c, i) => box(g, c, 16, 112 + i * 17, 64, 9)); g.strokeStyle = "#fff"; g.lineWidth = 7; line(g, 48, 290, 48, 226); line(g, 28, 246, 48, 226, 68, 246); });
      q.push(flat(tiles, x, W, PAVE - 1, 0, 1290), flat(tactile, x + 382, 36, PAVE - 1, KERB, 0), face(far, x, 236, W, 390, 1000), wing(near, x + 1, 236, 390, 0, 1000, { light: 0.92 }),
        flat(solid("#eef1ef"), x - 10, W + 20, 236, -20, 1000, { light: 0.9 }), face(fascia, x - 15, 214, W + 30, 24, -22));
      for (const z of [140, 380, 760]) q.push(flat(T.tube, x + 170, 460, 238, z, z + 16, { glow: true }));
      for (const ex of [10, 716]) {
        q.push(quad(steps, [[x + ex, 252, 985], [x + ex + 120, 252, 985], [x + ex + 120, PAVE - 2, 660], [x + ex, PAVE - 2, 660]]));
        for (const s of [0, 120]) q.push(quad(solid("#5b6a70"), [[x + ex + s, 200, 985], [x + ex + s, PAVE - 60, 650], [x + ex + s, PAVE - 2, 650], [x + ex + s, 252, 985]], { light: s ? 0.85 : 1 }));
      }
      for (const gx of [-2, 710]) q.push(flat(T.shadow, x + gx - 10, 160, PAVE - 2, 560, 640), face(gates, x + gx, 496, 140, 130, 600));
      q.push(face(booth, x + 120, 246, 560, 380, 690), wing(glass, x + 120, 246, 380, 500, 690), wing(glass, x + 680, 246, 380, 500, 690));
      personAt(610); counterAt(499); q.push(face(head, x + 100, 238, 600, 44, 494));
      for (const [px, pz] of [[790, 900], [34, 60], [774, 60]] as const) q.push(post(round, x + px, 236, 52, PAVE - 236, pz));
      q.push(...solidPoles("#59686e"), flat(T.shadow, x - 176, 150, PAVE - 1, -110, -40), face(totem, x - 150, PAVE - 330, 96, 330, -76));
    } else if ("booth" in look) { // a milk booth stands by itself on the pavement, with trees behind it
      const blue = look.booth, room = art?.room ?? "#dcebf4", skin = paint(400, 390, 1, (g) => { box(g, "#f4f7f8", 0, 0, 400, 390); box(g, blue, 0, 250, 400, 140); box(g, "#0001", 0, 250, 400, 6); });
      const back = paint(620, 390, 1.7, (g) => { box(g, room, 0, 0, 620, 390); g.drawImage(inside, 40, 2, 540, 272); shade(g, 0, 0, 620, 50, [[0, "#0003"], [1, "#0000"]]); });
      const slats = paint(800, 760, 0.8, (g) => { box(g, "#eef2f3", 0, 0, 800, 760); for (let i = 0; i < 20; i++) box(g, "#d9e1e4", i * 40, 0, 4, 760); });
      const hem = paint(800, 40, 1.4, (g) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? "#fff" : blue; g.beginPath(); g.roundRect(i * 50, -10, 50, 46, [0, 0, 22, 22]); g.fill(); } });
      q.push(flat(T.shadow, x + 20, 760, PAVE - 2, 420, 960), face(back, x + 90, 236, 620, 390, 860), wing(solid(room), x + 91, 236, 390, 500, 860, { light: 0.9 }), wing(solid(room), x + 709, 236, 390, 500, 860, { light: 0.9 }),
        wing(skin, x + 76, 236, 390, 500, 880, { light: 0.86 }), wing(skin, x + 724, 236, 390, 500, 880, { light: 0.92 }), face(skin, x + 76, 236, 34, 390, 500), face(skin, x + 690, 236, 34, 390, 500),
        flat(slats, x, 800, 236, 0, 900, { light: 0.94 }), face(solid("#dfe5e7"), x, 218, 800, 18, -1), face(hem, x, 234, 800, 40, -2), flat(T.tube, x + 330, 140, 239, 560, 574, { glow: true }));
      personAt(610); counterAt(499);
      q.push(...solidPoles("#8fa5ae"));
    } else if ("wall" in look) {
      const room = art?.room ?? "#a58c70";
      const back = paint(620, 411, 1.7, (g) => { box(g, room, 0, 0, 620, 411); g.drawImage(inside, 40, 23, 540, 272); box(g, "#0000002b", 0, 311, 620, 100); shade(g, 0, 0, 620, 60, [[0, "#0003"], [1, "#0000"]]); shade(g, 0, 0, 90, 411, [[0, "#0003"], [1, "#0000"]], false); shade(g, 530, 0, 90, 411, [[0, "#0000"], [1, "#0003"]], false); });
      const sideWall = (from: number) => paint(900, 411, 1.2, (g) => { box(g, room, 0, 0, 900, 411); const s = inside.width / 540; for (let i = 0; i < 5; i++) g.drawImage(inside, from * s, 0, 166 * s, inside.height, 44 + i * 170, 23, 160, 272); box(g, "#0000002b", 0, 311, 900, 100); shade(g, 0, 0, 900, 70, [[0, "#0004"], [1, "#0000"]]); shade(g, 620, 0, 280, 411, [[0, "#0000"], [1, "#0003"]], false); });
      const floor = paint(620, 900, 1, (g) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 12; j++) box(g, (i + j) % 2 ? "#c9b9a0" : "#d9ccb6", i * 77.5, j * 75, 77.5, 75); shade(g, 0, 0, 620, 420, [[0, "#0006"], [1, "#0000"]]); shade(g, 0, 760, 620, 140, [[0, "#fff0"], [1, "#ffffff40"]]); });
      q.push(flat(solid("#e9e2d2"), x + 90, 620, 215, 0, 900, { ...I, light: 0.9 }), flat(floor, x + 90, 620, PAVE - 1, 0, 900, I), face(back, x + 90, 215, 620, 411, 900, I), wing(sideWall(0), x + 90, 215, 411, 0, 900, { ...I, light: 0.94 }), wing(sideWall(374), x + 710, 215, 411, 0, 900, { ...I, light: 0.94 }));
      for (const z of [250, 640]) q.push(flat(T.tube, x + 330, 140, 217, z, z + 14, I));
      q.push({ tex: T.fan, fan: [x + 400, 246, 340], u: 1, v: 1, light: 0.95, inside: true });
      personAt(610); counterAt(499, top);
      q.push(wing(T.metal, x + 130, 238, 388, 0, 26, { light: 0.8 }), wing(T.metal, x + 670, 238, 388, 0, 26, { light: 0.8 }), ...building(x, look, true));
      q.push(face(T.metal, x + 728, 66, 6, 6, -40), { tex: flag, flag: { x: x + 731, y: 70, h: 116, from: -166, to: -36 }, u: 1, v: 1, light: 1 });
    }
    q.push(flat(T.metal, x + 126, 548, 226, -30, 0, { light: 0.7 }), wing(T.metal, x + 126, 54, 172, -30, 0, { light: 0.9 }), wing(T.metal, x + 674, 54, 172, -30, 0, { light: 0.9 }), face(sign, x + 126, 54, 548, 172, -30, { glow: true }),
      face(T.garland, x + 120, 212, 560, 74, -34, { glow: true, when: () => decked.has(id) }), face(T.fairy, x + 120, 40, 560, 40, -36, { glow: true, when: () => decked.has(id) }));
    if (sun.lamps) q.push(flat(T.pool, x + 60, 680, PAVE - 3, -180, "wall" in look ? 60 : 520, { glow: true }));
    if (id === "tea" && !shopIn(city, id)?.side) q.push(flat(T.shadow, x - 10, 150, PAVE - 1, -100, 0), face(T.stool, x + 14, PAVE - 92, 96, 92, -50), flat(T.shadow, x + 690, 130, PAVE - 1, stall ? 90 : -100, stall ? 200 : 0), ...(stall ? [face(T.stool, x + 700, PAVE - 92, 96, 92, 150), face(T.stool, x + 4, PAVE - 92, 96, 92, 210)] : [face(T.stool, x + 700, PAVE - 92, 96, 92, -50)]));
    sides.forEach((tex, i) => q.push(flat(T.shadow, x + (i ? 686 : -6), 120, PAVE - 2, -86, -20), face(tex, x + (i ? 690 : 0), 230, 110, 400, -52)));
    blocks.push({ mid: shop.mid, quads: q });
    shops.push(shop); shops.sort((a, b) => a.x - b.x);
  }

  async function market() {
    const x = at.fruit;
    ground(T.earth, x, 1600);
    const people = [] as HTMLImageElement[];
    for (const id of ["bakery", "juice", "vegetable", "medical", "fruit", "fancy"] as PlaceId[]) people.push(await image(<Person place={id} city={city} />, [296, 260, 208, 264], 1.2 * Q, lookOf(id, city)));
    street.push(
      face(paint(2700, 1000, 0.75, (g) => { leafy(g, 2700, 520, 38, 100); for (let i = 0; i < 9; i++) stall(g, people[(i + 1) % 6]!, 30 + i * 298, 1000, 0.78, i + 1); }), x - 500, PAVE - 1000, 2700, 1000, 1480),
      face(paint(1840, 480, 1, (g) => { stall(g, people[0]!, 30, 480, 1, 0); stall(g, people[3]!, 714, 480, 1, 3); stall(g, people[5]!, 1440, 480, 1, 5); }), x - 100, PAVE - 480, 1840, 480, 1010));
    const banner = paint(660, 150, 2, (g) => { box(g, "#1f6b52", 0, 0, 660, 150); g.strokeStyle = "#f3cf7a"; g.lineWidth = 4; g.strokeRect(8, 8, 644, 134); lettering(g, font, local.market, 60, 26, 540, 64, "#fff6dd"); g.font = '700 22px "Alte Haas"'; g.letterSpacing = "1.5px"; g.fillText("MARKET", 330, 126); });
    blocks.push({ mid: x + 801, quads: [...[-778, 778].map((d) => post(T.pole, x + 800 + d, -190, 17, PAVE + 190, 26)), face(T.metal, x + 22, -174, 1556, 4, 24), face(banner, x + 470, -180, 660, 150, 20)] });
  }

  function scenery() {
    ([[local.houses[0], -300, "flat", "#6d8f9a"], [local.houses[1], -360, ml ? "tile" : "balcony", "#7a5a86"], [local.houses[2], -270, "flat", "#9a6a4a"], [local.houses[3], -380, "balcony", "#5b7f5a"]] as const).forEach(([wall, top, roof, trim], i) => {
      for (const x of i < 2 ? [-800 * (i + 1), -800 * (i + 3)] : [END + 800 * (i - 2), END + 800 * i]) blocks.push({ mid: x + 400, quads: building(x, { wall, top, roof, trim }, false) });
    });
    const poles = [-1600, -800, ...[...ORDER.filter((id, i) => i % 2 === 0 && id !== "bus").map((id) => at[id]), ...(yards.length ? [YARD] : [])].sort((a, b) => a - b), END + 800, END + 1600];
    poles.forEach((x, i) => {
      const before = poles[i - 1];
      if (before !== undefined) blocks.push({ mid: (x + before) / 2, near: true, quads: [-150, -170].map((z) => face(T.wire, before, -300, x - before, 70, z)) });
      blocks.push({ mid: x, near: true, quads: [post(T.metal, x, -330, 15, 330 + PAVE, -160), wing(T.metal, x, -300, 9, -200, -120)] });
    });
    blocks.push({ mid: LANE + 200, quads: [post(T.tree, LANE + 250, -374, 560, 1000, 380)] });
    const ax = LANE + 20, az = -400, aw = 130, al = 280, ay = ROAD - 188;
    blocks.push({ mid: ax + al / 2, near: true, quads: [flat(T.shadow, ax - 40, al + 80, ROAD - 1, az - 40, az + aw + 40), wing(T.autoFront, ax + al - 14, ay, 188, az, az + aw), wing(T.autoFront, ax + 24, ay, 188, az, az + aw, { light: 0.7 }), flat(solid("#d9aa22"), ax + 90, 140, ay + 6, az + 6, az + aw - 6), face(T.autoSide, ax, ay, al, 188, az)] });
  }

  /* ---------- people and traffic ---------- */
  const decked = new Set<PlaceId>(), movers: Mover[] = [];
  const sprite = (w: number, h: number, scale: number, draw: (g: Pen) => void) => paint(w, h, scale, draw);
  const rider = (x: number, v: number, walks: boolean): Mover => { const block: Block = { mid: x, near: true, quads: [] }; blocks.push(block); return { x, v, walks, block }; };
  /** Someone walking by, drawn around their own middle so they can turn round. */
  function walker(look: Stroller, x: number, v: number, z: number, when?: () => boolean) {
    const m = rider(x, v, true), on = { ride: m, when }, top = PAVE - 352, hip = top + 184;
    const leg = (near: boolean) => ({ ...face(sprite(40, 172, 1.6, (g) => strollerLeg(g, look, near)), -20, hip, 40, 172, z + (near ? 0 : 2)), ...on, hip: [hip, near ? 0 : Math.PI] as [number, number] });
    m.block.quads.push({ ...flat(T.shadow, -62, 124, PAVE - 4, z - 34, z + 34), ...on }, leg(false), leg(true), { ...face(sprite(120, 350, 1.6, (g) => strollerBody(g, look)), -60, top, 120, 350, z - 1), ...on });
    return m;
  }
  function traffic() {
    STROLLERS.forEach((look, i) => { if (Q === 1 || i < 4) movers.push(walker(look, at[first] - 900 + i * 940, (i % 2 ? -1 : 1) * (74 + (i * 13) % 34), -108 - (i % 3) * 17 - i * 4)); });
    if (calm) return; // nothing speeds past when less movement is wanted
    let z = -227; // each in its own lane, or two that overlap flicker through each other
    const ride = (w: number, h: number, draw: (g: Pen) => void, x: number, v: number) => { z -= 5; const m = rider(x, v, false); m.block.quads.push({ ...flat(T.shadow, -w / 2 - 20, w + 40, ROAD - 2, z - 42, z + 42), ride: m }, { ...face(sprite(w, h, 1.7, draw), -w / 2, ROAD - h, w, h, z), ride: m }); movers.push(m); };
    const x = at[first];
    ride(300, 250, (g) => scooter(g, "#2f7f8f", "#e9e4d8", "#c4281c"), x - 2600, 640);
    ride(300, 250, (g) => bicycle(g, "#c9b36a"), x - 900, 270);
    ride(300, 250, (g) => scooter(g, "#c4533a", "#d9593a", "#26343a", "#d9593a"), x - 6400, 720);
    ride(290, 190, (g) => { g.fillStyle = "#1d2426"; g.beginPath(); g.roundRect(58, 24, 174, 80, 10); g.fill(); g.fillStyle = "#8a5638"; dot(g, 196, 52, 15); dot(g, 96, 56, 14); g.fillStyle = "#b59a63"; g.beginPath(); g.roundRect(174, 68, 44, 40, 12); g.fill(); g.fillStyle = "#d9487a"; g.beginPath(); g.roundRect(76, 71, 40, 40, 12); g.fill(); g.globalCompositeOperation = "destination-over"; g.drawImage(autoArt, 0, 0, 290, 190); g.globalCompositeOperation = "source-over"; }, x - 4600, 560);
  }

  /* ---------- someone who stops you ---------- */
  type Guest = Body & { canvas: HTMLCanvasElement; tex: WebGLTexture; block: Block; walk: Mover; state: "coming" | "here" | "leaving" };
  let guest: Guest | null = null, wanted: PasserId | null = null;
  async function greet(who: PasserId) {
    const g0 = GUESTS[who], top = topOf(city, who), skin = ["#a66f4b", "#8a5638", "#bd8660"][g0.skin ?? 0]!, k = 0.62, head = PAVE - 352, mid = at[here] + 400, z = -152;
    await rest(); // the page may be in the middle of drawing itself
    const art = await image(<Person who={g0} live />, [296, 260, 208, 264], 3.4 * Q, { counter: "", shirt: top });
    if (wanted !== who || !alive) return;
    const bust = upload(sheet(208, 264, 3.2, (g) => { g.drawImage(art, 296, 260, 208, 264); if (g0.lower === "saree") { shape(g, g0.cloth, 446, 414, 492, 446, 500, 524, 372, 524, 304, 524, 306, 486); g.strokeStyle = "#f3cf7a"; g.lineWidth = 7; line(g, 446, 414, 306, 486); } }, 296, 260));
    const below = paint(190, 206, 2.2, (g) => { // from the waist down, with both arms
      const c = g0.cloth, dark = "#00000022";
      if (g0.lower === "saree") { shape(g, c, 52, 60, 138, 60, 156, 200, 34, 200); for (let i = 0; i < 5; i++) shape(g, dark, 82 + i * 9, 70, 86 + i * 9, 70, 90 + i * 13, 196, 80 + i * 13, 196); box(g, "#f3cf7a", 35, 186, 120, 9); }
      else if (g0.lower === "mundu") { shape(g, c, 50, 60, 140, 60, 146, 188, 44, 188); shape(g, dark, 92, 66, 98, 66, 112, 188, 100, 188); box(g, "#b8902f", 45, 178, 101, 6); for (const u of [62, 104]) box(g, skin, u, 188, 22, 10); }
      else { for (const u of [56, 100]) { box(g, c, u, 60, 34, 134); } box(g, dark, 90, 66, 10, 128); }
      if (g0.lower !== "saree") for (const u of [52, 102]) { g.fillStyle = "#2a2523"; g.beginPath(); g.roundRect(u, 190, 38, 14, 6); g.fill(); }
      shape(g, top, 46, 0, 144, 0, g0.lower === "kurta" ? 152 : 144, g0.lower === "kurta" ? 120 : 76, g0.lower === "kurta" ? 38 : 46, g0.lower === "kurta" ? 120 : 76);
      if (g0.lower === "saree") { shape(g, c, 46, 0, 144, 0, 144, 76, 46, 76); shape(g, dark, 46, 0, 60, 0, 120, 76, 96, 76); }
      for (const [u, d] of [[35, -1], [129, 1]] as const) { g.fillStyle = skin; g.beginPath(); g.roundRect(u + d * 2, 30, 23, 62, 11); g.fill(); g.fillStyle = top; g.beginPath(); g.roundRect(u, -12, 27, 62, [0, 0, 8, 8]); g.fill(); box(g, dark, d < 0 ? u + 24 : u, 0, 3, 46); }
      if (who === "cricket") { g.save(); g.translate(144, 84); g.rotate(-0.12); box(g, "#3a3330", -4, -26, 9, 40); g.fillStyle = "#d9b26f"; g.beginPath(); g.roundRect(-12, 12, 25, 100, 6); g.fill(); box(g, "#c4281c", -12, 34, 25, 15); g.restore(); }
      if (who === "grandpa") { g.strokeStyle = "#6b4a2f"; g.lineWidth = 7; g.lineCap = "round"; g.beginPath(); g.moveTo(150, 204); g.lineTo(150, 84); g.arc(162, 84, 12, Math.PI, 0); g.stroke(); }
      if (who === "auntie") { g.strokeStyle = "#8a6239"; g.lineWidth = 4; line(g, 32, 118, 46, 84, 60, 118); g.fillStyle = "#e0b04a"; g.beginPath(); g.roundRect(16, 116, 58, 62, 6); g.fill(); box(g, "#c4533a", 16, 134, 58, 9); g.fillStyle = "#4f8f5c"; for (let i = 0; i < 4; i++) dot(g, 28 + i * 11, 114 - (i % 2) * 5, 9); }
    });
    const pad = document.createElement("canvas"); pad.width = 500; pad.height = 400;
    const live = newFace(browOf(g0)); drawFace(pad.getContext("2d")!, live);
    const side = innerWidth < 900 ? 640 : 900, block: Block = { mid, near: true, quads: [] };
    const me: Guest = { face: live, mid, waist: head + 164, size: k, canvas: pad, tex: upload(pad), block, state: "coming", walk: walker({ skin, hair: g0.hair!, top, lower: g0.cloth, long: g0.lower !== "trousers" }, mid + side, -470, z, () => me.state !== "here") };
    const stands = { when: () => me.state === "here" };
    block.quads.push(flat(T.shadow, mid - 100, 200, PAVE - 4, z - 50, z + 50, stands), face(below, mid - 95, head + 152, 190, 206, z, stands), { ...face(bust, mid - 104 * k, head, 208 * k, 264 * k, z - 1, stands), sway: me }, { ...face(me.tex, mid + (FACE[0] - 400) * k, head + (FACE[1] - 260) * k, FACE[2] * k, FACE[3] * k, z - 2, stands), sway: me });
    blocks.push(block); guest = me;
    if (calm) arrive(me);
  }
  const arrive = (me: Guest) => { me.state = "here"; hooks.met(); };
  const drop = (me: Guest) => { for (const b of [me.block, me.walk.block]) blocks.splice(blocks.indexOf(b), 1); if (guest === me) guest = null; };
  function life(dt: number) {
    for (const m of movers) {
      if (!calm) m.x += m.v * dt;
      const wide = m.walks ? 2400 : 5200; // they come round again once you can't see them
      if ((m.x - cam.x) * Math.sign(m.v) > wide) m.x = cam.x - Math.sign(m.v) * (wide - 40);
      m.block.mid = m.x;
    }
    if (!guest) return;
    const w = guest.walk;
    if (guest.state === "coming" && !trip) { w.x = Math.max(guest.mid, w.x + w.v * dt); if (w.x === guest.mid) arrive(guest); }
    if (guest.state === "leaving") { w.x += w.v * dt; if (calm || Math.abs(w.x - cam.x) > 2600) return drop(guest); }
    w.block.mid = w.x;
  }

  /* ---------- camera ---------- */
  type Frame = { x: number; y: number; w: number; h: number }; // the part of the screen that isn't covered by the panel
  const cam = { x: at[first] + 400, y: EYE, z: HOME, yaw: 0 }, vel = { x: 0, y: 0, z: 0, yaw: 0 };
  let room: Frame = { x: 0, y: 0, w: innerWidth, h: innerHeight };
  const lens = { f: 0, cx: 0, cy: 0 };
  let spot: Spot = "street", here: PlaceId = first, goal = at[first] + 400, trip: { from: typeof cam; to: typeof cam; t: number; time: number } | null = null;
  let mood: Mood = "calm", stroll = 0, active = false, leanTo = 0, lean = 0, inside = 0, now = 0, alive = true, detail = 1.75;
  // Critically damped spring: starts at once, never overshoots, and can change its mind halfway.
  const follow = (key: "x" | "y" | "z" | "yaw", to: number, time: number, dt: number) => { const w = 2 / time, x = w * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), d = cam[key] - to, t = (vel[key] + w * d) * dt; vel[key] = (vel[key] - w * t) * e; cam[key] = to + (d + t) * e; };
  const aim = () => ({ f: spot === "board" ? 590 * Math.min(room.w * 0.92 / 548, room.h / 330) : 760 * Math.min(room.h / (stroll ? 920 : 800), room.w / (spot === "sign" ? 840 : 610)), cx: room.x + room.w / 2, cy: room.y + room.h / 2 });
  Object.assign(lens, aim());

  function step(dt: number) {
    now += dt; life(dt); lean += (leanTo - lean) * (1 - Math.exp(-dt * 5));
    const want = aim(), ease = calm ? 1 : 1 - Math.exp(-dt * 7);
    lens.f += (want.f - lens.f) * ease; lens.cx += (want.cx - lens.cx) * ease; lens.cy += (want.cy - lens.cy) * ease;
    if (trip) {
      trip.t = Math.min(1, trip.t + dt / trip.time);
      const { from, to, t } = trip, go = smooth(t), into = to.z > from.z;
      cam.x = mix(from.x, to.x, smooth(into ? clamp(t / 0.62, 0, 1) : clamp((t - 0.3) / 0.7, 0, 1)));
      cam.yaw = mix(from.yaw, to.yaw, smooth(clamp(t / 0.6, 0, 1))) + (into ? Math.sin(Math.PI * clamp(t / 0.6, 0, 1)) * clamp((to.x - from.x) / 3000, -0.6, 0.6) : 0);
      cam.z = mix(from.z, to.z, go);
      cam.y = mix(from.y, to.y, go) + Math.sin(go * Math.PI * 6) * 5 * Math.sin(Math.PI * t); // footsteps
      if (t === 1) { vel.x = vel.y = vel.z = vel.yaw = 0; trip = null; }
    } else if (spot === "street") {
      if (stroll) { // the landing page walks up and down the street by itself
        if (goal > END - 700) stroll = -1; else if (goal < 500) stroll = 1;
        goal += stroll * dt * 110;
      }
      follow("x", goal, 0.46, dt);
      const pace = clamp(vel.x / 2400, -1, 1); // look where you are walking, then turn to the shop as you slow down
      follow("yaw", pace * 0.8 + lean * 0.1 + stroll * 0.22, 0.26, dt); follow("z", HOME - Math.abs(pace) * 150, 0.4, dt); follow("y", EYE, 0.4, dt);
    } else { const to = SPOTS[spot]; follow("x", at[here] + 400 + lean * (spot === "counter" ? 36 : 14), 0.5, dt); follow("yaw", lean * (spot === "counter" ? 0.1 : 0.03), 0.5, dt); follow("z", to.z, 0.5, dt); follow("y", to.y, 0.5, dt); }
    inside = clamp((cam.z + 260) / 330, 0, 1);
  }
  /** The spot to stand at, and whose shop it is. */
  function go(next: Spot, place: PlaceId) {
    const moved = next !== spot || place !== here;
    if (!moved) return 0;
    const old = spot, to = { x: at[place] + 400, yaw: 0, ...SPOTS[next] };
    spot = next; here = place; goal = to.x;
    if (old === "street" && next === "street") return 0; // walking uses the spring
    if (calm) { Object.assign(cam, to); trip = null; canvas.animate({ opacity: [0, 1] }, 250); return 0; }
    trip = { from: { ...cam }, to, t: 0, time: (old === "street" || next === "street" ? 1.35 : 1.5) + Math.min(1.1, Math.abs(cam.x - to.x) / 3200) };
    return trip.time;
  }

  /* ---------- one frame ---------- */
  let data = new Float32Array(30 * 900);
  function corners(q: Quad): P3[] {
    if (q.ride) { // walking: legs swing from the hip and the body rises with each step
      const m = q.ride, d = Math.sign(m.v), step = m.walks && !calm ? m.x * 0.0225 : 0, up = m.walks ? Math.abs(Math.cos(step)) * 5 : Math.sin(m.x * 0.03) * 1.5;
      const a = q.hip && !calm ? Math.sin(step * d + q.hip[1]) * 0.44 : 0, c = Math.cos(a), s = Math.sin(a), hy = q.hip?.[0] ?? 0;
      return q.pts!.map(([x, y, z]) => { const dy = y - hy; return [m.x + (x * c - dy * s) * d, hy + x * s + dy * c - (y < PAVE - 10 ? up : 0), z]; });
    }
    if (q.fan) { const [x, y, z] = q.fan, a = calm ? 0 : now * 7; return [0, 1, 2, 3].map((i) => { const b = a + Math.PI / 4 + i * Math.PI / 2; return [x + Math.cos(b) * 118, y, z + Math.sin(b) * 118]; }); }
    if (q.post) { const { x, y, w, h, z } = q.post, c = Math.cos(cam.yaw) * w / 2, s = -Math.sin(cam.yaw) * w / 2; return [[x - c, y, z - s], [x + c, y, z + s], [x + c, y + h, z + s], [x - c, y + h, z - s]]; }
    if (q.flag) { const { x, y, h, from, to } = q.flag, [a, b] = cam.x < x ? [to, from] : [from, to]; return [[x, y, a], [x, y, b], [x, y + h, b], [x, y + h, a]]; }
    if (q.sway && !calm) { // breathing, nodding and tilting the head, all from the waist
      const { tilt, nod } = q.sway.face, mx = q.sway.mid, my = q.sway.waist, size = q.sway.size, c = Math.cos(tilt), s = Math.sin(tilt), k = 1 + Math.sin(now * 1.7 + mx) * 0.003;
      return q.pts!.map(([x, y, z]) => { const dx = x - mx, dy = (y - my) * k; return [mx + dx * c - dy * s, my + dx * s + dy * c + nod * size * clamp(-dy / size / 200, 0, 1), z]; });
    }
    return q.pts!;
  }
  function draw(vw = canvas.clientWidth || innerWidth, vh = canvas.clientHeight || innerHeight, dpr = Math.min(devicePixelRatio || 1, detail)) {
    const W = Math.round(vw * dpr), H = Math.round(vh * dpr);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    gl.viewport(0, 0, W, H); gl.clear(gl.DEPTH_BUFFER_BIT);
    const fx = 2 * lens.f / vw, fy = 2 * lens.f / vh, up = 1 - 2 * lens.cy / vh, right = 2 * lens.cx / vw - 1;
    gl.uniform3f(uCam!, cam.x, cam.y, cam.z); gl.uniform2f(uTurn!, Math.cos(cam.yaw), Math.sin(cam.yaw)); gl.uniform4f(uLens!, fx, fy, up, right);
    // Far blocks first. Posts and the auto stand in front of the shopfronts, so they go last.
    const far = (b: Block) => Math.abs(b.mid - cam.x);
    const seen = blocks.filter((b) => far(b) < 7000).sort((a, b) => (a.near ? 1 : 0) - (b.near ? 1 : 0) || far(b) - far(a));
    const list = [...street, ...seen.flatMap((b) => b.quads.filter((q) => (!q.inside || far(b) < 2400) && (!q.when || q.when())))];
    if (data.length < (list.length + 1) * 30) data = new Float32Array((list.length + 200) * 30);
    let n = 0;
    const put = (p: P3, u: number, v: number) => { data[n++] = p[0]; data[n++] = p[1]; data[n++] = p[2]; data[n++] = u; data[n++] = v; };
    { // the sky is a wide wall far away that turns with you
      const R = 9000, c = Math.cos(cam.yaw), s = Math.sin(cam.yaw), w = R / fx * 2.2, hy = R / fy * 2.2, u = cam.yaw * 0.6, P = (k: number, y: number): P3 => [cam.x + s * R + c * w * k, cam.y + y, cam.z + c * R - s * w * k];
      const A = P(-1, -hy), B = P(1, -hy), C = P(1, hy * 0.4), D = P(-1, hy * 0.4); put(A, u, 0); put(B, u + 2, 0); put(C, u + 2, 1); put(A, u, 0); put(C, u + 2, 1); put(D, u, 1);
    }
    for (const q of list) { const [a, b, c, d] = corners(q) as [P3, P3, P3, P3]; put(a, 0, 0); put(b, q.u, 0); put(c, q.u, q.v); put(a, 0, 0); put(c, q.u, q.v); put(d, 0, q.v); }
    gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, n), gl.DYNAMIC_DRAW);
    gl.disable(gl.DEPTH_TEST); gl.bindTexture(gl.TEXTURE_2D, T.sky); gl.uniform3f(uLight!, 1, 1, 1); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.enable(gl.DEPTH_TEST);
    let tex: WebGLTexture | null = null, light = -1, lit: Rgb | null = null;
    list.forEach((q, i) => {
      const l = q.light * (q.inside ? 0.74 + 0.26 * inside : 1);
      if (q.tex !== tex) gl.bindTexture(gl.TEXTURE_2D, (tex = q.tex));
      const by = q.glow ? sun.glow : sun.tint;
      if (l !== light || by !== lit) { light = l; lit = by; gl.uniform3f(uLight!, l * by[0], l * by[1], l * by[2]); }
      gl.drawArrays(gl.TRIANGLES, 6 + i * 6, 6);
    });
  }
  const signs = new Map<PlaceId, Writing>();
  let wet: { s: Shop; t: number } | null = null; // lettering that is still fading in
  const tick = (dt: number) => {
    step(dt); point();
    if (wet) { const was = Math.floor(wet.t * 8); wet.t = Math.min(1, wet.t + dt / 0.25); if (Math.floor(wet.t * 8) > was) wet.s.repaint(signs.get(wet.s.id)!, wet.t); if (wet.t === 1) wet = null; }
    for (const s of shops) if (Math.abs(s.mid - cam.x) < 900 && feel(s.face, s.id === here && spot !== "street" && spot !== "meet" ? mood : "calm", spot === "counter" && s.id === here, now, dt, calm)) {
      drawFace(s.canvas.getContext("2d")!, s.face);
      gl.bindTexture(gl.TEXTURE_2D, s.faceTex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, s.canvas); gl.generateMipmap(gl.TEXTURE_2D);
    }
    if (guest?.state === "here" && feel(guest.face, mood, true, now, dt, calm)) {
      drawFace(guest.canvas.getContext("2d")!, guest.face);
      gl.bindTexture(gl.TEXTURE_2D, guest.tex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, guest.canvas); gl.generateMipmap(gl.TEXTURE_2D);
    }
    draw();
  };

  /* ---------- pointing, dragging and keys on the street ---------- */
  // The cursor says where a click takes you: an arrow along the street, or a hand to go in.
  const badge = (path: string) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="56" height="56"><circle cx="28" cy="28" r="25" fill="#c4281c" stroke="#fff" stroke-width="3"/><path d="${path}" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`)}") 28 28, `;
  const ARROW = { 1: badge("M16 28h23M30 18l10 10-10 10") + "e-resize", "-1": badge("M40 28H17M26 18L16 28l10 10") + "w-resize" };
  let pointer: { x: number; on: boolean } | null = null, cursor = "", drag: { x: number; far: number } | null = null;
  const walk = (id: PlaceId) => { here = id; goal = at[id] + 400; };
  const next = (d: number) => ORDER[ORDER.indexOf(here) + d];
  const side = (x: number) => { const d = x > innerWidth * 0.72 ? 1 : x < innerWidth * 0.28 ? -1 : 0; return d && next(d) ? d : 0; };
  const move = (id: PlaceId) => { walk(id); hooks.moved(id); };
  function point() {
    const way = active && Math.abs(goal - cam.x) > 60 ? Math.sign(goal - cam.x) : 0; // already walking
    const d = (way || (active && pointer?.on ? side(pointer.x) : 0)) as 1 | -1 | 0, want = !active || !pointer ? "" : drag ? "grabbing" : d ? ARROW[d] : "pointer";
    if (want !== cursor) { cursor = want; canvas.style.cursor = want; document.documentElement.style.setProperty("--cursor", want || "pointer"); }
  }
  const wander = (dx: number) => {
    goal = clamp(goal + dx, 200, END - 200);
    const near = ORDER.reduce((b, id) => (Math.abs(at[id] + 400 - goal) < Math.abs(at[b] + 400 - goal) ? id : b));
    if (near !== here) { here = near; hooks.moved(near); }
  };
  addEventListener("pointermove", (e) => { const mouse = e.pointerType === "mouse"; pointer = mouse ? { x: e.clientX, on: e.target === canvas } : null; if (mouse && !calm) leanTo = e.clientX / innerWidth * 2 - 1; }, on);
  addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key], id = d && next(d); if (active && id && !(e.target instanceof HTMLInputElement)) { e.preventDefault(); move(id); } }, on);
  canvas.addEventListener("pointerdown", (e) => { if (!active) return; drag = { x: e.clientX, far: 0 }; canvas.setPointerCapture(e.pointerId); }, on);
  canvas.addEventListener("pointermove", (e) => { if (!drag || !active) return; const dx = drag.x - e.clientX; drag.x = e.clientX; drag.far += Math.abs(dx); if (drag.far > 6) wander(dx * 1400 / innerWidth * (innerWidth < 600 ? 1 : 1.3)); }, on);
  canvas.addEventListener("pointercancel", () => { drag = null; }, on);
  canvas.addEventListener("pointerup", (e) => {
    const d = drag; drag = null; if (!d || d.far > 6 || !active) return;
    const to = e.pointerType === "mouse" ? side(e.clientX) : 0; if (to) return move(next(to)!);
    const a = cam.yaw + Math.atan((e.clientX - lens.cx) / lens.f); if (Math.abs(a) > 1.5) return;
    const x = cam.x + Math.tan(a) * -cam.z, id = ORDER.find((o) => x > at[o] && x < at[o] + 800); if (id) hooks.entered(id);
  }, on);
  canvas.addEventListener("wheel", (e) => { if (!active) return; e.preventDefault(); wander((e.deltaX || e.deltaY) * 1.6); }, { ...on, passive: false });

  canvas.addEventListener("webglcontextlost", () => { if (alive) hooks.lost(); }, on); // phones drop the drawing when a tab sleeps

  /* ---------- start: nearest places first, the rest while you are already looking ---------- */
  await Promise.all(['800 26px "Cooper"', '700 24px "Alte Haas"', `650 90px ${script}`].map((f, i) => document.fonts.load(f, i < 2 ? "Aa" : placeIn(city, ORDER[0]!).sign[0])));
  let last = 0, frames = 0, since = 0, slow = 0;
  const frame = (t: number) => {
    if (!alive) return;
    tick(Math.min(0.05, (t - last) / 1000 || 0)); last = t;
    if (++frames % 60 === 0) { // slow device? draw fewer pixels, and go back if that made no difference
      const ms = (t - since) / 60; since = t;
      if (frames === 300 && ms > 22) { slow = ms; detail = 1; } else if (frames === 420 && slow && ms > slow * 0.85) detail = 1.75;
    }
    requestAnimationFrame(frame);
  };
  scenery(); traffic();
  const rush = [...ORDER].sort((a, b) => Math.abs(at[a] - at[first]) - Math.abs(at[b] - at[first]));
  let ordered: PlaceId | null = null;
  const dress = (s: Shop) => { const want = signs.get(s.id); if (want) s.repaint(want); s.served = ordered === s.id; };
  const ready = (async () => {
    for (const id of rush) {
      if (!alive) return;
      await build(id); dress(shops.find((s) => s.id === id)!);
      if (id === "fruit") await market();
      if (id === first) { tick(0.016); requestAnimationFrame(frame); hooks.shown(); }
      await rest();
    }
  })();
  ready.catch((e) => console.error("street", e));

  return {
    ready, cam, tick, walk, go,
    /** Which part of the screen is free, in CSS pixels. */
    fit: (r: Frame, now = false) => { room = r; if (now) Object.assign(lens, aim()); },
    feel: (m: Mood) => { mood = m; },
    use: (street: boolean) => { active = street; drag = null; },
    amble: (yes: boolean) => { stroll = yes && !calm ? stroll || 1 : 0; if (yes) goal = cam.x; },
    nearest: () => ORDER.reduce((b, id) => (Math.abs(at[id] + 400 - cam.x) < Math.abs(at[b] + 400 - cam.x) ? id : b)),
    /** Repaint a board: part of a word while it is being learned, or without its English. */
    paint: (id: PlaceId, w: Partial<Writing> = {}) => {
      const usual = { text: placeIn(city, id).sign[0], en: placeIn(city, id).sign[1].toUpperCase() }, old = signs.get(id) ?? usual, want = { ...usual, ...w };
      if (JSON.stringify(old) === JSON.stringify(want)) return;
      signs.set(id, want); const s = shops.find((v) => v.id === id); if (!s) return;
      const fades = !calm && spot === "board" && want.text !== old.text && !want.whole; // a new letter fades in; the board itself never leaves
      wet = fades ? { s, t: 0 } : null; s.repaint(want, fades ? 0 : 1);
    },
    /** Hangs a garland over every place you have finished. */
    deck: (ids: PlaceId[]) => { decked.clear(); ids.forEach((id) => decked.add(id)); },
    /** Someone walks up to you, or says goodbye and walks on. */
    guest: (who: PasserId | null) => {
      if (who === wanted) return;
      wanted = who;
      if (guest) { if (who) drop(guest); else { guest.walk.x = guest.mid; guest.state = "leaving"; } }
      if (who) greet(who).catch((e) => { console.error("guest", e); hooks.met(); });
    },
    /** A wide picture of the street around one place, for a postcard. The screen itself doesn't change. */
    snap: (id: PlaceId, w: number, h: number) => {
      const was = { cam: { ...cam }, lens: { ...lens } };
      Object.assign(cam, { x: at[id] + 400, y: EYE, z: HOME, yaw: 0 }); Object.assign(lens, { f: w * -HOME / 2250, cx: w / 2, cy: h * 0.6 });
      draw(w, h, 1);
      const out = document.createElement("canvas"); out.width = w; out.height = h; out.getContext("2d")!.drawImage(canvas, 0, 0);
      Object.assign(cam, was.cam); Object.assign(lens, was.lens); draw();
      return out;
    },
    serve: (id: PlaceId | null) => { ordered = id; for (const s of shops) s.served = s.id === id; },
    run: (s: number) => { for (let i = 0; i < s * 60; i++) step(1 / 60); for (let i = 0; i < 40; i++) tick(1 / 60); }, // skips ahead, for checking stills
    state: () => ({ spot, here, moving: !!trip, shops: shops.length, error: gl.getError(), faces: shops.find((s) => s.id === here)?.face }),
    stop: () => { alive = false; off.abort(); document.documentElement.style.removeProperty("--cursor"); gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
}
