import { useEffect, useLayoutEffect, useImperativeHandle, useRef, useState, type Ref, type RefObject } from "react";
import type { PasserId } from "../content/passers.ts";
import { type PlaceId } from "../content/places.ts";
import type { Mood } from "./face.ts";
import type { City } from "./letters.ts";
import { createWorld, type Spot, type World, type Writing } from "./world";

export type StreetHandle = { nearest: () => PlaceId; snap: World["snap"] | (() => null) };
type Props = {
  city: City; spot: Spot; place: PlaceId; mood: Mood; served: boolean;
  walking: boolean; // the street belongs to the visitor: hover, drag, arrow keys and clicks move them
  ambling: boolean; // the landing page strolls by itself
  guest: PasserId | null; // someone who has stopped you
  decked: PlaceId[]; // places you have finished
  sign: Partial<Writing>;
  room: RefObject<HTMLElement | null>; // the part of the page left free for the street
  label: string; onMove: (p: PlaceId) => void; onEnter: (p: PlaceId) => void; onFail: () => void; onLost: () => void; onMet: () => void; ref?: Ref<StreetHandle>;
};

/** The street behind every screen. Remount it (key) to change city. */
export function Street({ city, spot, place, mood, served, walking, ambling, guest, decked, sign, room, label, onMove, onEnter, onFail, onLost, onMet, ref }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [world, setWorld] = useState<World | null>(null);
  const [shown, setShown] = useState(false);
  const calls = useRef({ onMove, onEnter, onFail, onLost, onMet });
  calls.current = { onMove, onEnter, onFail, onLost, onMet };
  useImperativeHandle(ref, () => ({ nearest: () => world?.nearest() ?? place, snap: world?.snap ?? (() => null) }), [world, place]);

  useEffect(() => {
    let live = true, made: World | null = null;
    createWorld(canvas.current!, city, place, { moved: (p) => calls.current.onMove(p), entered: (p) => calls.current.onEnter(p), shown: () => live && setShown(true), lost: () => calls.current.onLost(), met: () => calls.current.onMet() })
      .then((w) => { made = w; if (!live) return w.stop(); setWorld(w); if (import.meta.env.DEV) Object.assign(window, { world: w }); })
      .catch((e) => { console.error("street", e); if (live) calls.current.onFail(); });
    return () => { live = false; made?.stop(); };
  }, []);

  // The view is centred on the part of the page the panel leaves free, wherever that is.
  const first = useRef(true);
  useEffect(() => {
    if (!world) return;
    const fit = () => { const r = room.current; if (r && r.offsetHeight) { world.fit({ x: r.offsetLeft, y: r.parentElement!.offsetTop, w: r.offsetWidth, h: r.offsetHeight }, first.current); first.current = false; } };
    fit();
    const watch = new ResizeObserver(fit); watch.observe(room.current!); addEventListener("resize", fit);
    return () => { watch.disconnect(); removeEventListener("resize", fit); };
  });
  useEffect(() => { world?.use(walking); }, [world, walking]);
  useEffect(() => { world?.amble(ambling); }, [world, ambling]);
  useEffect(() => { world?.feel(mood); }, [world, mood]);
  useEffect(() => { world?.deck(decked); }, [world, decked.join()]);
  useEffect(() => { world?.serve(served ? place : null); }, [world, served, place]);
  useEffect(() => {
    world?.paint(place, sign);
  }, [world, place, JSON.stringify(sign)]);
  useEffect(() => () => world?.paint(place), [world, place]);
  useLayoutEffect(() => { // before the next card is drawn, so it never shows, hides and shows again
    if (!world || ambling) return;
    const time = world.go(spot, place), box = room.current!;
    if (!time) return;
    box.style.setProperty("--wait", `${time * 0.8}s`); // cards wait until you have arrived
    const t = setTimeout(() => box.style.removeProperty("--wait"), time * 800 + 400);
    return () => { clearTimeout(t); box.style.removeProperty("--wait"); };
  }, [world, spot, place, ambling]);
  useEffect(() => { world?.guest(guest); }, [world, guest]); // after go, so they come to where you are standing

  return <canvas ref={canvas} className={`street ${shown ? "shown" : ""}`} role="img" aria-label={label} />;
}
