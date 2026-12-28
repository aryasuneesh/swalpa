import type { PasserId } from "../content/passers.ts";
import type { City } from "../content/places.ts";
import type { Who } from "./Art";
// Everything on the street that moves by itself, and the light it moves in.

export type Rgb = [number, number, number];
/** The street keeps your time of day. `tint` colours what the sun lights, `glow` what is lit from inside, `far` the haze. */
export type Light = { sky: [string, string, string]; tint: Rgb; glow: Rgb; far: Rgb; lamps: boolean; stars?: boolean };
const LIGHTS: Record<"morning" | "day" | "evening" | "night", Light> = {
  morning: { sky: ["#8fbfe0", "#f6dfc0", "#f9e6cb"], tint: [1.03, 0.97, 0.89], glow: [1, 0.99, 0.95], far: [0.93, 0.88, 0.79], lamps: false },
  day: { sky: ["#4fa3d6", "#b4dcee", "#d5ebf1"], tint: [1.02, 1.01, 0.97], glow: [1, 1, 1], far: [0.83, 0.905, 0.925], lamps: false },
  evening: { sky: ["#4c6db0", "#e9939a", "#f9c48a"], tint: [1, 0.88, 0.76], glow: [1.03, 0.97, 0.88], far: [0.92, 0.7, 0.62], lamps: true },
  night: { sky: ["#141c3a", "#2b3866", "#46507e"], tint: [0.45, 0.5, 0.72], glow: [1.02, 0.95, 0.83], far: [0.17, 0.21, 0.37], lamps: true, stars: true },
};
export const partOfDay = (hour: number) => (hour < 5 || hour >= 19 ? "night" : hour < 9 ? "morning" : hour < 16 ? "day" : "evening");
export const lightAt = (hour: number) => LIGHTS[partOfDay(hour)];

/** How each passer-by looks. `lower` is what they wear below the waist. */
export type Guest = Who & { lower: "trousers" | "mundu" | "saree" | "kurta"; cloth: string };
export const GUESTS: Record<PasserId, Guest> = {
  student: { skin: 0, style: "long", hair: "#1f1815", strap: "#24425e", lower: "kurta", cloth: "#e9e4d8" },
  grandpa: { skin: 1, style: "thin", hair: "#c9ccca", tache: true, glasses: true, lower: "mundu", cloth: "#f7f3e6" },
  cricket: { skin: 2, style: "cap", hair: "#1f4e79", lower: "trousers", cloth: "#eef0ee" },
  auntie: { skin: 0, style: "bun", hair: "#3a3230", bindi: true, lower: "saree", cloth: "#c22a5e" },
};
const TOPS: Record<City, [string, string, string, string]> = { // student, grandpa, cricketer, auntie
  ml: ["#d9773d", "#f4efe0", "#f7f7f2", "#2f7f74"], kn: ["#3f7d92", "#e6dcc0", "#e8d26a", "#a8324a"], hi: ["#a01f4a", "#e9dfc8", "#8fb8d9", "#d98a2b"],
  ta: ["#7a4f9a", "#f4efe0", "#f2d23a", "#1f6b52"], te: ["#2f8a4e", "#dfe6ea", "#e8893a", "#6b1f5a"],
};
export const topOf = (city: City, who: PasserId) => TOPS[city][["student", "grandpa", "cricket", "auntie"].indexOf(who)]!;

/** Someone seen from the side as they walk past, 120 wide and 350 tall, facing right. Legs are drawn on their own so they can swing. */
export type Stroller = { skin: string; hair: string; top: string; lower: string; long?: boolean; bag?: string };
export const STROLLERS: Stroller[] = [
  { skin: "#a66f4b", hair: "#241d1b", top: "#4f7fa8", lower: "#39424e", bag: "#6b4a2f" },
  { skin: "#8a5638", hair: "#241d1b", top: "#b8405e", lower: "#d9a441", long: true },
  { skin: "#bd8660", hair: "#8b8f90", top: "#e9e4d8", lower: "#7a6a58" },
  { skin: "#a66f4b", hair: "#1f1815", top: "#2f8066", lower: "#e6dcc0", long: true, bag: "#e8b92e" },
  { skin: "#8a5638", hair: "#241d1b", top: "#e0903c", lower: "#2f4a63" },
];
type Pen = CanvasRenderingContext2D;
const path = (g: Pen, color: string, d: string) => { g.fillStyle = color; g.fill(new Path2D(d)); };
export function strollerBody(g: Pen, { skin, hair, top, lower, long, bag }: Stroller) {
  if (long) path(g, lower, "M42 168C36 230 30 290 26 332H96C94 290 88 230 82 168z"), path(g, "#0000001c", "M42 168C36 230 30 290 26 332H48C50 280 54 220 60 168z");
  path(g, skin, "M52 66h18v26H52z");
  path(g, top, long ? "M44 84c10-6 26-6 34 0 10 26 10 70 6 108H40c-6-40-6-82 4-108z" : "M42 84c10-6 28-6 36 0 10 26 10 74 6 112H40c-6-42-6-86 2-112z");
  if (bag) path(g, bag, "M22 100h22v62H22c-9 0-9-62 0-62z");
  path(g, skin, "M44 34c0-22 38-26 42 0l1 10 6 9-7 3c0 14-6 20-16 20-16 0-26-14-26-42z");
  path(g, hair, long ? "M84 30C80 6 44 6 39 32c-2 22 2 34 0 74-1 8 16 8 16 0 2-26-3-34 1-46 2-10 6-20 28-30z" : "M85 30C82 4 40 6 40 38c0 10 3 18 8 24l6-2c-2-14 2-22 8-26 8-2 16-2 23-4z");
  g.fillStyle = "#1d1816"; g.beginPath(); g.arc(80, 42, 2.4, 0, 7); g.fill();
  path(g, "#0000001f", "M52 94h20l3 62H50z"); path(g, top, "M52 92h20l2 40H52z"); path(g, skin, "M53 132h20l8 34c2 9-13 12-16 3z"); // the near arm
}
/** One leg, 40 wide and 170 tall, hanging from the hip at the top. */
export const strollerLeg = (g: Pen, { lower }: Stroller, near: boolean) => { path(g, lower, "M8 0h24l-3 150H12z"); if (!near) path(g, "#0003", "M8 0h24l-3 150H12z"); path(g, "#2a2523", "M10 148h18l12 12c2 6 0 8-4 8H10z"); };

/** A scooter and its rider, 300 wide and 250 tall. */
export function scooter(g: Pen, paint: string, top: string, helmet: string, box?: string) {
  for (const x of [58, 236]) { g.fillStyle = "#1a1f21"; g.beginPath(); g.arc(x, 218, 31, 0, 7); g.fill(); g.fillStyle = "#aab6ba"; g.beginPath(); g.arc(x, 218, 14, 0, 7); g.fill(); }
  path(g, paint, "M24 176c10-30 40-34 104-32l10 48h50l18-86h20l22 92c-20-4-38 2-44 24H92c-4-26-40-38-68-46z"); path(g, "#0000001f", "M96 206h112l-3 16H92z");
  path(g, "#2b3336", "M40 134h100c8 0 8 14 0 14H44c-10 0-12-14-4-14z"); path(g, "#fff6d8", "M222 112h14c8 4 8 18 0 22h-10z");
  if (box) { path(g, box, "M22 74h52v60H22z"); path(g, "#0000001f", "M22 74h52v9H22z"); }
  path(g, "#39424e", "M92 118h36c30 2 46 10 46 28l-4 44h-22l-2-38H96c-10 0-14-32-4-34z"); path(g, "#2a2523", "M144 186h28l12 12c0 6-2 8-6 8h-34z");
  path(g, top, "M96 60c14-8 34-6 38 6l8 62H86c-4-28-2-54 10-68z"); path(g, top, "M118 68c10-4 18 2 24 14l18 22-12 14-26-22z"); path(g, "#a66f4b", "M150 100l38 4c10 2 8 16-2 16l-44-4z");
  path(g, "#a66f4b", "M112 40h26v24h-26z"); path(g, "#a66f4b", "M118 20h32l6 20c0 10-10 14-20 12z"); path(g, helmet, "M98 40c-4-30 14-40 32-40 20 0 28 14 26 26l-28 2-4 24c-14 4-24 0-26-12z");
  g.strokeStyle = "#2b3336"; g.lineWidth = 7; g.lineCap = "round"; g.beginPath(); g.moveTo(186, 108); g.lineTo(216, 100); g.stroke();
}
/** A bicycle, 300 wide and 250 tall, ridden by someone with a cap or bare head. */
export function bicycle(g: Pen, top: string) {
  g.strokeStyle = "#1a1f21"; g.lineWidth = 6; for (const x of [66, 226]) { g.beginPath(); g.arc(x, 200, 45, 0, 7); g.stroke(); }
  g.strokeStyle = "#7a2a22"; g.lineWidth = 7; g.stroke(new Path2D("M66 200l52-76h84l24 76M118 124l24 76h-76M142 200l62-70M202 124l-4-26h22")); path(g, "#2b3336", "M98 110h40c6 0 6 11 0 11h-34z");
  path(g, "#39424e", "M106 100h30l34 44-6 50h-20l4-44-46-26z"); path(g, "#2a2523", "M142 190h24l10 9v7h-34z");
  path(g, top, "M108 46c12-8 30-4 34 8l4 52h-44c-4-22-2-46 6-60z"); path(g, "#8a5638", "M130 58l66 34c8 6 2 16-6 13l-66-26z");
  path(g, "#8a5638", "M118 28h20v24h-20z"); path(g, "#8a5638", "M116 6h30l6 20c0 12-8 16-18 16-12 0-20-14-18-36z"); path(g, "#241d1b", "M148 14C142-6 108-4 110 20c0 8 2 14 6 18l5-14c10-2 18-4 27-10z");
}
