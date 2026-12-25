import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { PLACES, type PlaceId } from "../content/places.ts";
import type { City } from "./letters.ts";
import Scene from "./Scene";
import { metaOf } from "./Trip";

/** A place whose shutter rolls up just after it appears. */
function Place({ city, place, opening }: { city: City; place: PlaceId; opening: boolean }) {
  const [open, setOpen] = useState(!opening);
  useEffect(() => { const t = setTimeout(() => setOpen(true), 30); return () => clearTimeout(t); }, []);
  const sign = PLACES[city][place].sign;
  return <Scene city={city} place={place} current sign={sign[0]} en={sign[1].toUpperCase()} lit open={open} served={false} talking={false} label={metaOf(place).en} />;
}

/** The street view: pointing at a place fades it in over the last one. */
export function Preview({ city, place }: { city: City; place: PlaceId }) {
  const [layers, setLayers] = useState([{ place, n: 0 }]);
  const top = layers.at(-1)!;
  if (top.place !== place) setLayers([top, { place, n: top.n + 1 }]);
  return layers.map((l) => <div className="layer" key={l.n} aria-hidden={l !== top}><Place city={city} place={l.place} opening={l.n > 0} /></div>);
}

export type Flight = { place: PlaceId; opening: boolean; from: DOMRect; radius: number; then: () => void };
const EASE = "cubic-bezier(.3, 0, .1, 1)";
/** Grows the scene from where it sits to the full screen, then moves in while the next step appears. */
export function FullScreen({ city, flight, done }: { city: City; flight: Flight; done: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const { from: r, radius, then } = flight;
    const W = box.current!.clientWidth, H = box.current!.clientHeight;
    // Scenes fill their box from the top centre (xMidYMin slice). Drawing the whole 800 by 670 scene here lets one scale line both sizes up.
    const full = Math.max(W / 800, H / 670), s = Math.max(r.width / 800, r.height / 670) / full;
    Object.assign(inner.current!.style, { width: `${800 * full}px`, height: `${670 * full}px`, left: `${(W - 800 * full) / 2}px` });
    const keep = { duration: 480, easing: EASE, fill: "both" } as const;
    const all: Animation[] = [];
    let live = true;
    // The timer covers a paused tab, where animations never report that they finished.
    const run = (a: Animation[], ms: number, f: () => void) => { all.push(...a); Promise.race([Promise.all(a.map((x) => x.finished)), new Promise((ok) => setTimeout(ok, ms + 150))]).then(() => live && f(), () => {}); };
    run([
      box.current!.animate({ clipPath: [`inset(${r.top}px ${W - r.right}px ${H - r.bottom}px ${r.left}px round ${radius}px)`, "inset(0 round 0)"] }, keep),
      inner.current!.animate({ transform: [`translate(${r.left + r.width / 2 - W / 2}px, ${r.top}px) scale(${s})`, "none"] }, keep),
    ], 480, () => {
      then();
      const out = { duration: 360, easing: "ease-out", fill: "both" } as const;
      run([box.current!.animate({ opacity: [1, 0] }, out), inner.current!.animate({ transform: ["none", "scale(1.18)"] }, out)], 360, done);
    });
    return () => { live = false; all.forEach((a) => a.cancel()); };
  }, []);
  return <div className="flight" ref={box} aria-hidden="true"><div ref={inner}><Place city={city} place={flight.place} opening={flight.opening} /></div></div>;
}
