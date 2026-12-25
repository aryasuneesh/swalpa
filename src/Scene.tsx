import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { META, type PlaceId } from "../content/places.ts";
import { Good } from "./Goods";
// The shopfront. Drawn from photos of ordinary streets in Kochi and Bengaluru:
// tin and acrylic boards, roller shutters, steel pots, ribbed glasses, biscuit jars, a payment stand.
export type SceneProps = { city: "ml" | "kn"; place: PlaceId; sign: string; en: string; lit: boolean; open: boolean; served?: boolean; talking?: boolean; current: boolean; label: string };

const LOOK: Partial<Record<PlaceId, [counter: string, shirt: string, board: string, letter: string, en: string]>> = {
  bakery: ["#8c5a3c", "#e9e4d8", "#fff6dd", "#8a2f1d", "#4a2a1c"],
  juice: ["#4f8a5b", "#d9773d", "#2f7d4a", "#fff3b0", "#ffffff"],
  shawarma: ["#7a3a2e", "#30383b", "#262e31", "#f3a33a", "#ffffff"],
  fruit: ["#6f8a4a", "#7f9fb8", "#fdf3c8", "#2c6b46", "#20292c"],
  vegetable: ["#5c7f4a", "#a8683a", "#e8f1df", "#235a38", "#20292c"],
  fancy: ["#8a4a6b", "#6a7fa0", "#b0305c", "#ffe9a6", "#ffffff"],
  clothes: ["#4f6277", "#c9bfa8", "#24425e", "#ffffff", "#f3cf7a"],
  medical: ["#e4eaea", "#f4f7f7", "#ffffff", "#1f7a4d", "#c4281c"],
  bank: ["#53616b", "#dfe6ea", "#1f4e79", "#ffffff", "#f3cf7a"],
  bus: ["#53616b", "#b59a63", "#1f4e79", "#ffffff", "#ffffff"],
  auto: ["#53616b", "#b59a63", "#f4c430", "#20292c", "#20292c"],
  petrol: ["#53616b", "#c4533a", "#ffffff", "#c4281c", "#1f4e79"],
};

const Person = () => (
  <g className="person">
          <path d="M304 520c0-70 34-104 72-110h48c38 6 72 40 72 110z" className="shirt" />
          <path d="M378 392h44v26c-8 16-36 16-44 0z" fill="#8f5b3c" />
          <path d="M376 410l24 24 24-24 9 5-16 34-17-14-17 14-16-34z" className="collar" />
          <path d="M400 436v80" stroke="#000" strokeOpacity=".16" strokeWidth="2" />
          <ellipse cx="357" cy="358" rx="8" ry="13" fill="#9b6544" /><ellipse cx="443" cy="358" rx="8" ry="13" fill="#9b6544" />
          <path d="M358 340c0-42 18-54 42-54s42 12 42 54c0 40-16 66-42 66s-42-26-42-66z" fill="#a66f4b" />
          <path d="M354 344c-6-46 16-70 48-70 34 0 52 24 44 70-4-18-8-28-16-34-20 8-46 6-58-2-8 8-14 18-18 36z" fill="#241d1b" />
          <path d="M373 341q9-6 18 0M409 341q9-6 18 0" fill="none" stroke="#241d1b" strokeWidth="4" strokeLinecap="round" />
          <g className="eyes"><circle cx="382" cy="353" r="4.2" fill="#1d1816" /><circle cx="418" cy="353" r="4.2" fill="#1d1816" /></g>
          <path d="M400 356l-4 15h8" fill="none" stroke="#83502f" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path className="smile" d="M385 384q15 12 30 0" fill="none" stroke="#5d2c20" strokeWidth="4" strokeLinecap="round" />
          <ellipse className="mouth" cx="400" cy="387" rx="9" ry="6" fill="#5d2c20" />
  </g>
);

function Bus({ ml }: { ml: boolean }) {
  const [body, band] = ml ? ["#bd3a2c", "#f2dfa9"] : ["#3b7cae", "#eef3f5"];
  return (
    <>
      <rect x="-20" y="250" width="860" height="336" rx="22" fill={body} /><rect x="-20" y="462" width="860" height="34" fill={band} />
      {[30, 168, 520, 658].map((x) => <g key={x}><rect x={x} y="288" width="118" height="140" rx="8" fill="#26343a" /><rect x={x + 6} y="294" width="106" height="128" rx="5" fill="#a9c6cf" /><path d={`M${x + 6} 350h106M${x + 6} 384h106M${x + 6} 400h106`} stroke="#4c5d63" strokeWidth="4" /><path d={`M${x + 22} 338l22-36`} stroke="#fff" strokeOpacity=".5" strokeWidth="7" /></g>)}
      <rect x="306" y="262" width="188" height="318" rx="6" fill="#3a3330" />
      <clipPath id="bus-door"><rect x="306" y="262" width="188" height="258" /></clipPath>
      <g clipPath="url(#bus-door)" className="arrives"><Person /></g>
      <path d="M306 520h188v60H306z" fill="#7b858a" /><path d="M306 520h188M306 550h188" stroke="#d9dfe0" strokeWidth="6" />
      <g className="doors" fill={body} stroke="#26343a" strokeWidth="4"><rect x="306" y="262" width="94" height="318" /><rect x="400" y="262" width="94" height="318" /><rect x="322" y="290" width="62" height="150" rx="5" fill="#a9c6cf" /><rect x="416" y="290" width="62" height="150" rx="5" fill="#a9c6cf" /></g>
      <path d="M300 270v300M500 270v300" stroke="#d9dfe0" strokeWidth="5" strokeLinecap="round" />
      {[150, 650].map((x) => <g key={x}><circle cx={x} cy="584" r="50" fill="#23292b" /><circle cx={x} cy="584" r="24" fill="#aab6ba" /><circle cx={x} cy="584" r="8" fill="#59686e" /></g>)}
    </>
  );
}

function Auto({ ml }: { ml: boolean }) {
  const [hood, body] = ml ? ["#e8b92e", "#2a3033"] : ["#e8b92e", "#3d8a4c"];
  return (
    <>
      <path d="M214 330c0-60 60-84 186-84s186 24 186 84v170H214z" fill={hood} />
      <rect x="244" y="284" width="312" height="196" rx="14" fill="#26343a" /><rect x="254" y="294" width="292" height="176" rx="8" fill="#7f9aa3" />
      <clipPath id="auto-glass"><rect x="254" y="294" width="292" height="176" rx="8" /></clipPath>
      <g clipPath="url(#auto-glass)"><rect x="254" y="420" width="292" height="60" fill="#4b3a33" /><g className="arrives" transform="translate(0 14)"><Person /></g><path d="M280 470L350 290M308 470l70-180" stroke="#fff" strokeOpacity=".16" strokeWidth="12" /></g>
      <path d="M206 476h388l18 84c4 24-12 34-34 34H222c-22 0-38-10-34-34z" fill={body} />
      <path d="M200 506h400" stroke={hood} strokeWidth="10" /><circle cx="400" cy="536" r="24" fill="#f7f3dc" stroke="#aab6ba" strokeWidth="6" />
      <rect x="232" y="528" width="42" height="18" rx="9" fill="#e07b2a" /><rect x="526" y="528" width="42" height="18" rx="9" fill="#e07b2a" />
      <path d="M352 594c0-30 96-30 96 0z" fill="#59686e" /><rect x="376" y="574" width="48" height="58" rx="16" fill="#23292b" /><rect x="198" y="584" width="40" height="46" rx="10" fill="#23292b" /><rect x="562" y="584" width="40" height="46" rx="10" fill="#23292b" />
      <path d="M244 330l-40-10M556 330l40-10" stroke="#3a4549" strokeWidth="6" /><rect x="176" y="302" width="30" height="42" rx="6" fill="#3a4549" /><rect x="594" y="302" width="30" height="42" rx="6" fill="#3a4549" />
    </>
  );
}

const Pump = ({ x, fill }: { x: number; fill: string }) => (
  <g transform={`translate(${x} 300)`}>
    <rect width="120" height="300" rx="10" fill="#f4f7f7" /><rect width="120" height="54" rx="10" fill={fill} /><rect y="40" width="120" height="14" fill={fill} />
    <rect x="16" y="72" width="88" height="66" rx="5" fill="#26343a" /><path d="M28 92h64M28 108h64M28 124h40" stroke="#b9e0c0" strokeWidth="6" />
    <rect x="16" y="160" width="88" height="110" rx="5" fill="#dfe6e7" /><path d="M30 178v44c0 26 26 26 26 0v-30" fill="none" stroke="#23292b" strokeWidth="7" strokeLinecap="round" /><rect x="44" y="172" width="42" height="18" rx="5" fill={fill} />
  </g>
);
const Petrol = () => (
  <>
    <rect y="238" width="800" height="22" fill="#dfe6e7" /><rect y="254" width="800" height="8" fill="#c4281c" />
    <path d="M60 262v348M740 262v348" stroke="#b9c4c7" strokeWidth="22" />
    <Pump x={120} fill="#c4281c" /><Pump x={560} fill="#1f4e79" />
    <g className="arrives"><Person /></g>
    {/* the learner's car, seen from behind the bonnet */}
    <path d="M250 632v-70c0-30 26-52 60-52h180c34 0 60 22 60 52v70z" fill="#d6dcde" /><path d="M300 512c10-6 190-6 200 0" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
    <rect x="266" y="556" width="64" height="24" rx="10" fill="#fff8e0" stroke="#9aa6aa" strokeWidth="3" /><rect x="470" y="556" width="64" height="24" rx="10" fill="#fff8e0" stroke="#9aa6aa" strokeWidth="3" /><rect x="346" y="562" width="108" height="26" rx="6" fill="#4b5659" /><rect x="352" y="596" width="96" height="20" rx="3" fill="#fff" stroke="#9aa6aa" />
  </>
);

export default function Scene({ city, place, sign, en, lit, open, served, talking, current, label }: SceneProps) {
  const ml = city === "ml";
  const look = LOOK[place];
  const form = META.find((m) => m.id === place)!.form;
  const street = place === "bus" || place === "auto" || place === "petrol";
  // Long names are painted smaller so they always fit the board.
  const text = useRef<SVGTextElement>(null);
  useLayoutEffect(() => {
    const fit = () => {
      const t = text.current;
      if (!t) return;
      const base = ml ? 92 : 76;
      t.style.fontSize = `${base}px`;
      t.style.fontSize = `${Math.min(base, (base * 480) / Math.max(1, t.getComputedTextLength()))}px`;
    };
    fit();
    document.fonts.addEventListener("loadingdone", fit);
    return () => document.fonts.removeEventListener("loadingdone", fit);
  }, [sign, ml]);
  return (
    <svg style={look && ({ "--counter": look[0], "--shirt": look[1], "--board": look[2], "--letter": look[3], "--en": look[4] } as CSSProperties)} className={`scene ${city} ${lit ? "lit" : ""} ${open ? "open" : ""} ${talking ? "talking" : ""} ${served ? "hasOrder" : ""} ${current ? "current" : ""}`} aria-hidden={!current} viewBox="0 0 800 700" preserveAspectRatio="xMidYMid slice" role="img" aria-label={label}>
      <defs>
        <clipPath id={`door-${city}`}><rect x="130" y="238" width="540" height="272" /></clipPath>
        <pattern id={`slats-${city}`} width="20" height="17" patternUnits="userSpaceOnUse">
          <rect width="20" height="17" className="slat" /><rect width="20" height="4" fill="#fff" opacity=".28" /><rect y="14" width="20" height="3" fill="#000" opacity=".16" />
        </pattern>
        <pattern id={`tiles-${city}`} width="34" height="26" patternUnits="userSpaceOnUse">
          <rect width="34" height="26" fill="#a9563b" /><path d="M0 0v18a17 8 0 0 0 34 0V0" fill="#bd6748" /><path d="M0 18a17 8 0 0 0 34 0" fill="none" stroke="#7c3a27" strokeWidth="2" />
        </pattern>
      </defs>

      {/* building */}
      <rect width="800" height="610" className="wall" />
      {place === "petrol" ? <rect width="800" height="610" fill="#cfe0e6" /> : ml ? (
        <>
          <rect y="0" width="800" height="52" fill={`url(#tiles-${city})`} />
          <rect y="52" width="800" height="9" fill="#5a4a40" />
          {[24, 704].map((x) => (
            <g key={x} transform={`translate(${x} 262)`}>
              <rect width="72" height="150" fill="#355f78" /><rect x="5" y="5" width="29" height="140" fill="#5f97b3" /><rect x="38" y="5" width="29" height="140" fill="#5f97b3" />
              <path d="M10 18h19M10 30h19M10 42h19M10 54h19M43 18h19M43 30h19M43 42h19M43 54h19" stroke="#355f78" strokeWidth="3" />
            </g>
          ))}
        </>
      ) : (
        <>
          <rect width="800" height="58" fill="#c9ced0" />
          {[40, 190, 520, 670].map((x) => <g key={x}><rect x={x} y="0" width="90" height="42" fill="#6f8792" /><path d={`M${x + 45} 0v42`} stroke="#e9eded" strokeWidth="4" /></g>)}
          <rect y="58" width="800" height="8" fill="#a5adb0" />
          {[22, 698].map((x) => <g key={x}><rect x={x} y="246" width="80" height="264" fill="#8d9698" /><path d={`M${x} 334h80M${x} 422h80`} stroke="#77807f" strokeWidth="2" /></g>)}
        </>
      )}
      <path d="M0 96C180 118 260 92 420 106S700 92 800 112" fill="none" stroke="#33393b" strokeWidth="2.5" opacity=".55" />

      {place === "bus" && <Bus ml={ml} />}
      {place === "auto" && <Auto ml={ml} />}
      {place === "petrol" && <Petrol />}
      {!street && <>
      {/* inside */}
      <g clipPath={`url(#door-${city})`}>
        <rect x="130" y="238" width="540" height="272" className="inside" />
        <rect x="300" y="249" width="200" height="7" rx="3.5" fill="#fffef2" />
        <rect x="150" y="334" width="500" height="8" fill="#6b5442" />
        {[160, 214, 268, 490, 544, 598].map((x, i) => <g key={x} transform={`translate(${x} 268)`}><Good form={form} i={i} /></g>)}
        {/* shopkeeper */}
        <Person />
      </g>
      <g className="onCounter">
        {place === "tea" && <g transform="translate(170 428)">
          <path className="steam" d="M34 0c-10-12 10-18 0-32M56 2c-10-12 10-18 0-32" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
          <path d="M4 24h86l-7 54H11z" fill="#aab6ba" /><path d="M16 30l4 42" stroke="#eef4f5" strokeWidth="7" strokeLinecap="round" /><ellipse cx="47" cy="24" rx="45" ry="8" fill="#7e8c91" /><ellipse cx="47" cy="24" rx="37" ry="5" fill="#a5683a" />
          <path d="M90 32h34" stroke="#3a3f41" strokeWidth="8" strokeLinecap="round" />
        </g>}
        <g transform="translate(588 428)">
          <path d="M6 78h52l-6-10H12z" fill="#3c4a4f" /><rect width="64" height="70" rx="5" fill="#fff" stroke="#b9c4c7" /><rect x="8" y="7" width="48" height="6" rx="3" fill="#2d6f95" />
          <path d="M12 20h14v14H12zM38 20h14v14H38zM12 46h14v14H12zM32 40h6v6h-6zM42 42h10v6H42zM34 52h8v8h-8zM46 54h6v6h-6z" fill="#23292b" />
        </g>
        <g className="served">
          {place !== "tea" ? (
            <g transform="translate(464 436)"><path d="M0 12l6-10 8 8 8-9 8 9 8-8 6 10v62H0z" fill="#c79b66" /><path d="M10 28v38M34 28v38" stroke="#000" strokeOpacity=".1" strokeWidth="3" /></g>
          ) : ml ? (
            <g transform="translate(466 440)"><path d="M0 0h44l-7 68H7z" fill="#e8f0f0" opacity=".85" /><path d="M2 16h40l-5.500 50H7.500z" fill="#b67640" /><path d="M2 16h40l-1 9H3z" fill="#e0b98a" /><path d="M13 20l3 44M22 20v44M31 20l-3 44" stroke="#fff" strokeOpacity=".35" strokeWidth="2.500" /></g>
          ) : (
            <g transform="translate(456 440)"><path d="M-6 44h76l-8 24H2z" fill="#aeb9bd" /><ellipse cx="32" cy="44" rx="38" ry="6" fill="#d6dee0" /><path d="M10 0h44l-4 46H14z" fill="#c3ccd0" /><path d="M18 6l3 34" stroke="#fff" strokeWidth="5" strokeLinecap="round" /><ellipse cx="32" cy="0" rx="24" ry="5" fill="#dfe6e8" /><ellipse cx="32" cy="0" rx="19" ry="3.500" fill="#8f5a34" /></g>
          )}
        </g>
      </g>
      <g clipPath={`url(#door-${city})`}><g className="shutter"><rect x="130" y="238" width="540" height="272" fill={`url(#slats-${city})`} /><rect x="130" y="494" width="540" height="16" fill="#59686e" /><rect x="372" y="484" width="56" height="8" rx="4" fill="#39464b" /></g></g>
      <rect x="122" y="228" width="556" height="12" fill="#4b5659" /><rect x="120" y="232" width="10" height="280" fill="#6d7a7d" /><rect x="670" y="232" width="10" height="280" fill="#6d7a7d" />

      {/* counter */}
      <rect x="96" y="506" width="608" height="18" rx="3" fill="#cfd7d9" /><rect x="96" y="506" width="608" height="5" rx="2" fill="#f4f8f8" />
      <rect x="110" y="524" width="580" height="106" className="counter" />
      <path d="M255 524v106M400 524v106M545 524v106" stroke="#000" strokeOpacity=".12" strokeWidth="2" />
      </>}
      {/* street */}
      {!street && <rect y="610" width="800" height="26" fill="#aeb4b3" />}
      <path d="M0 636h800v64H0z" fill="#6e7475" />
      {street && <rect y="628" width="800" height="12" fill="#8d9698" />}
      {!street && [0, 160, 320, 480, 640].map((x) => <rect key={x} x={x} y="624" width="80" height="14" fill="#2c3335" />)}
      {!street && [80, 240, 400, 560, 720].map((x) => <rect key={x} x={x} y="624" width="80" height="14" fill="#eef0ec" />)}

      {/* board */}
      <path d="M190 74v24M610 74v24" stroke="#4b5659" strokeWidth="6" />
      <rect x="126" y="92" width="548" height="134" rx="4" fill="#000" opacity=".16" transform="translate(5 7)" />
      <rect x="126" y="92" width="548" height="134" rx="4" className="board" /><rect x="133" y="99" width="534" height="120" rx="2" fill="none" className="rim" strokeWidth="3" />
      <text x="400" y={place !== "tea" ? 160 : ml ? 176 : 163} textAnchor="middle" className="signText" ref={text} lang={ml ? "ml" : "kn"}>{sign}</text>
      <text x="400" y={place === "tea" && ml ? 209 : 213} textAnchor="middle" className="signEn">{en}</text>
      {[142, 658].map((x) => [108, 210].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r="3.500" fill="#7d8789" />))}

      {/* leaves */}
      <g className="leaves" fill={ml ? "#3f7d4e" : "#4c7f43"}>
        <g transform="translate(-480 0) scale(1.6)"><path d="M800 0v92c-26 14-44-4-52-22-22 8-44-8-40-30-20-4-30-22-24-40z" /><path d="M800 0v54c-20 8-36-6-38-24-18 2-30-12-28-30z" fill="#61a066" /></g>
      </g>
    </svg>
  );
}
