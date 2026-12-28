import type { City, PlaceId } from "../content/places.ts";
import { ownOf } from "./CityShops";
// Drawings for the street, made from photos of ordinary streets in the cities it shows:
// tin and acrylic boards, roller shutters, steel pots, ribbed glasses, biscuit jars, a payment stand.
// Everything shares one scale: a shopfront is 800 wide, the pavement is at y 626, and people stand around x 400.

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
  chips: ["#b5452a", "#5f7d5a", "#ffd23f", "#b3261a", "#3a2418"],
  jewellery: ["#6b1f33", "#26343a", "#6b1f33", "#f3cf7a", "#ffffff"],
  thindi: ["#aab6ba", "#e6e0d0", "#8a2f1d", "#ffe9a6", "#ffffff"],
  sweets: ["#a8324a", "#e9e4d8", "#c22a5e", "#fff3cf", "#ffffff"],
  chaat: ["#7a4a2a", "#5f7f9a", "#c4520f", "#fff6dd", "#ffffff"],
  paratha: ["#aab6ba", "#7d8f6a", "#1d5c4a", "#ffd97a", "#ffffff"],
  milk: ["#2a5fa5", "#c98d4a", "#ffffff", "#1f56a0", "#c4281c"],
};

/** Colours of the counter, shirt and board. */
export const lookOf = (place: PlaceId, city: City) => {
  const [counter, shirt, board, letter, en] = ownOf(city, place).look ?? LOOK[place] ?? (city === "ml" ? ["#3f7d92", "#5b88a6", "#fdfdfa", "#c4281c", "#20292c"] : ["#6d5a52", "#b98a43", "#c4281c", "#ffe27a", "#ffffff"]);
  return { counter, shirt, board, letter, en };
};

export const CoffeeFilter = () => (
  <g transform="translate(160 380)">
    <path d="M8 6h64v56H8z" fill="#c99a3e" /><path d="M2 62h76v64H2z" fill="#d8ab4c" /><path d="M8 6h64M2 64h76" stroke="#94691f" strokeWidth="6" /><path d="M20 16v38M16 74v42" stroke="#fff" strokeOpacity=".5" strokeWidth="7" strokeLinecap="round" /><path d="M78 108h16v12" fill="none" stroke="#94691f" strokeWidth="7" />
    {[104, 134].map((x) => <g key={x}><path d={`M${x} 92h24l-3 34h-18z`} fill="#c3ccd0" /><ellipse cx={x + 12} cy="92" rx="12" ry="4" fill="#eef2f3" /></g>)}
  </g>
);

// A different person in every place. Skin is [face, neck, nose]; hair is a style and a colour.
export type Who = { skin?: 0 | 1 | 2; hair?: string; style?: "short" | "thin" | "curly" | "cap" | "turban" | "topi" | "long" | "bun"; bindi?: boolean; strap?: string; mark?: boolean; tache?: boolean; beard?: boolean; glasses?: boolean; apron?: string; badge?: boolean };
const SKIN = [["#a66f4b", "#8f5b3c", "#83502f"], ["#8a5638", "#74452b", "#633920"], ["#bd8660", "#a56f4c", "#96613f"]] as const;
const WHO: Partial<Record<PlaceId, Who>> = {
  bakery: { skin: 2, style: "thin", hair: "#8b8f90", tache: true, apron: "#fffaf0" },
  juice: { style: "curly", apron: "#2f7d4a" },
  shawarma: { skin: 2, style: "cap", hair: "#c4281c", beard: true, apron: "#7a3a2e" },
  fruit: { skin: 1, hair: "#5b5654", tache: true },
  vegetable: { skin: 1, style: "thin", hair: "#c9ccca", glasses: true },
  bus: { skin: 1, tache: true, badge: true },
  auto: { skin: 0, style: "curly", beard: true },
  petrol: { style: "cap", hair: "#1f4e79", badge: true },
  bank: { skin: 2, glasses: true, badge: true },
  medical: { skin: 0, style: "thin", hair: "#241d1b", glasses: true, tache: true, badge: true },
  clothes: { skin: 2, style: "curly" },
  fancy: { skin: 1, hair: "#3a2a24", beard: true },
  chips: { skin: 1, hair: "#4a4442", tache: true, apron: "#b5452a" },
  jewellery: { skin: 0, glasses: true, badge: true },
  thindi: { skin: 2, style: "thin", hair: "#5b5654", tache: true },
  milk: { skin: 1, style: "curly", glasses: true },
  sweets: { skin: 2, style: "thin", hair: "#8b8f90", tache: true, glasses: true },
  chaat: { skin: 0, tache: true, apron: "#d8a13a" },
  paratha: { skin: 2, style: "curly", beard: true, apron: "#fffaf0" },
};
const whoOf = (place: PlaceId, city: City): Who => ownOf(city, place).who ?? WHO[place] ?? {};
export const faceOf = (place: PlaceId, city: City) => browOf(whoOf(place, city));
export const browOf = ({ hair, tache }: Who) => {
  return { brow: hair === "#c9ccca" || hair === "#8b8f90" ? "#77797a" : "#241d1b", tache: !!tache };
};
/** `live` leaves out brows, eyes and mouth: the street paints those itself so they can move. */
export function Person({ live, ...of }: { live?: boolean } & ({ place: PlaceId; city: City } | { who: Who })) {
  const who = "who" in of ? of.who : whoOf(of.place, of.city), { skin = 0, hair = "#241d1b", style = "short", tache, beard, glasses, apron, badge, mark, bindi, strap } = who;
  const [face, neck, nose] = SKIN[skin];
  const { brow } = browOf(who);
  return (
    <g className="person">
      {style === "bun" && <circle cx="400" cy="276" r="21" fill={hair} />}
      {style === "long" && <path d="M350 344c-8-50 18-74 50-74s58 24 50 74c-2 30 4 54 8 84h-116c4-30 10-54 8-84z" fill={hair} />}
      <path d="M304 520c0-70 34-104 72-110h48c38 6 72 40 72 110z" className="shirt" />
      <path d="M378 392h44v26c-8 16-36 16-44 0z" fill={neck} />
      <path d="M376 410l24 24 24-24 9 5-16 34-17-14-17 14-16-34z" className="collar" />
      <path d="M400 436v80" stroke="#000" strokeOpacity=".16" strokeWidth="2" />
      {apron && <><path d="M362 412l8 46M438 412l-8 46" stroke={apron} strokeWidth="9" /><path d="M362 456h76l10 64h-96z" fill={apron} /><path d="M362 456h76" stroke="#000" strokeOpacity=".12" strokeWidth="4" /></>}
      {badge && <><rect x="430" y="454" width="30" height="13" rx="2" fill="#fffaf0" stroke="#7b858a" /><path d="M435 460.500h20" stroke="#7b858a" strokeWidth="2.500" /></>}
      {strap && <path d="M352 416l-6 104h20l4-108zM448 416l6 104h-20l-4-108z" fill={strap} />}
      <ellipse cx="357" cy="358" rx="8" ry="13" fill={neck} /><ellipse cx="443" cy="358" rx="8" ry="13" fill={neck} />
      <path d="M358 340c0-42 18-54 42-54s42 12 42 54c0 40-16 66-42 66s-42-26-42-66z" fill={face} />
      {beard && <path d="M359 354c5 14 10 20 20 19 12-6 30-6 42 0 10 1 15-5 20-19 0 32-14 55-41 55s-41-23-41-55z" fill={/^#(8|c9)/.test(hair) ? "#a3a7a6" : "#241d1b"} />}
      {beard && <path d="M378 380c9-6 35-6 44 0 1 22-45 22-44 0z" fill={face} />}
      {style === "short" && <path d="M354 344c-6-46 16-70 48-70 34 0 52 24 44 70-4-18-8-28-16-34-20 8-46 6-58-2-8 8-14 18-18 36z" fill={hair} />}
      {style === "thin" && <path d="M354 350c-8-34 0-58 22-66 14-6 34-6 48 0 22 8 30 32 22 66-3-16-7-26-13-34-8-14-20-18-33-18s-25 4-33 18c-6 8-10 18-13 34z" fill={hair} />}
      {style === "curly" && <g fill={hair}><path d="M356 340c-6-40 14-62 44-62s50 22 44 62c-4-16-10-24-18-28-16 6-38 6-52 0-8 4-14 12-18 28z" />{[[362, 312], [370, 292], [387, 280], [406, 277], [424, 285], [437, 301], [441, 320]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="13" />)}</g>}
      {style === "cap" && <><path d="M355 344c-3-14-2-26 2-34h86c4 8 5 20 2 34-3-10-6-16-10-20h-70c-4 4-7 10-10 20z" fill="#241d1b" /><path d="M356 316c0-32 18-46 44-46s44 14 44 46z" fill={hair} /><path d="M350 314h100c4 0 4 9 0 9H350c-4 0-4-9 0-9z" fill={hair} /><path d="M352 319h96" stroke="#000" strokeOpacity=".25" strokeWidth="5" /></>}
      {style === "turban" && <><path d="M354 326c-4-40 18-62 46-62s50 22 46 62c-26-20-66-20-92 0z" fill={hair} /><path d="M356 312c20-34 60-44 86-14M360 292c18-20 46-26 70-8M400 264c-6 16-6 28 0 42" fill="none" stroke="#000" strokeOpacity=".2" strokeWidth="4" /></>}
      {style === "topi" && <><path d="M354 344c-3-16-2-28 3-36h86c5 8 6 20 3 36-3-12-6-18-10-22h-72c-4 4-7 10-10 22z" fill={hair} /><path d="M358 312c0-30 18-38 42-38s42 8 42 38z" fill="#fffdf5" stroke="#d6cfba" strokeWidth="2" /><path d="M358 304h84" stroke="#d6cfba" strokeWidth="3" strokeDasharray="3 4" /></>}
      {(style === "long" || style === "bun") && <path d="M354 356c-9-52 16-76 46-76s55 24 46 76c-4-24-18-42-46-54-28 12-42 30-46 54z" fill={hair} />}
      {bindi && <circle cx="400" cy="334" r="3.6" fill="#b3261a" />}
      {mark && <path d="M392 326h16M392 331h16" stroke="#f4efe2" strokeWidth="2.500" strokeLinecap="round" />}
      {!live && <><path d="M373 341q9-6 18 0M409 341q9-6 18 0" fill="none" stroke={brow} strokeWidth="4" strokeLinecap="round" />
      <circle cx="382" cy="353" r="4.200" fill="#1d1816" /><circle cx="418" cy="353" r="4.200" fill="#1d1816" /></>}
      {glasses && <g fill="#fff" fillOpacity=".14" stroke="#2a3033" strokeWidth="3"><rect x="368" y="343" width="27" height="21" rx="8" /><rect x="405" y="343" width="27" height="21" rx="8" /><path d="M395 352h10M368 350l-9-3M432 350l9-3" /></g>}
      <path d="M400 356l-4 15h8" fill="none" stroke={nose} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {tache && <path d="M400 375c-8-4-19-1-22 7 8 0 15-1 22-3 7 2 14 3 22 3-3-8-14-11-22-7z" fill={brow} />}
      {!live && <path d={tache ? "M388 387q12 9 24 0" : "M385 384q15 12 30 0"} fill="none" stroke="#5d2c20" strokeWidth="4" strokeLinecap="round" />}
    </g>
  );
}

export const Kettle = () => (
  <g transform="translate(170 428)">
    <path d="M4 24h86l-7 54H11z" fill="#aab6ba" /><path d="M16 30l4 42" stroke="#eef4f5" strokeWidth="7" strokeLinecap="round" /><ellipse cx="47" cy="24" rx="45" ry="8" fill="#7e8c91" /><ellipse cx="47" cy="24" rx="37" ry="5" fill="#a5683a" />
    <path d="M90 32h34" stroke="#3a3f41" strokeWidth="8" strokeLinecap="round" />
  </g>
);
export const PayStand = () => (
  <g transform="translate(588 428)">
    <path d="M6 78h52l-6-10H12z" fill="#3c4a4f" /><rect width="64" height="70" rx="5" fill="#fff" stroke="#b9c4c7" /><rect x="8" y="7" width="48" height="6" rx="3" fill="#2d6f95" />
    <path d="M12 20h14v14H12zM38 20h14v14H38zM12 46h14v14H12zM32 40h6v6h-6zM42 42h10v6H42zM34 52h8v8h-8zM46 54h6v6h-6z" fill="#23292b" />
  </g>
);
export const TeaGlass = () => <g transform="translate(466 440)"><path d="M0 0h44l-7 68H7z" fill="#e8f0f0" opacity=".85" /><path d="M2 16h40l-5.500 50H7.500z" fill="#b67640" /><path d="M2 16h40l-1 9H3z" fill="#e0b98a" /><path d="M13 20l3 44M22 20v44M31 20l-3 44" stroke="#fff" strokeOpacity=".35" strokeWidth="2.500" /></g>;
export const CoffeeTumbler = () => <g transform="translate(456 440)"><path d="M-6 44h76l-8 24H2z" fill="#aeb9bd" /><ellipse cx="32" cy="44" rx="38" ry="6" fill="#d6dee0" /><path d="M10 0h44l-4 46H14z" fill="#c3ccd0" /><path d="M18 6l3 34" stroke="#fff" strokeWidth="5" strokeLinecap="round" /><ellipse cx="32" cy="0" rx="24" ry="5" fill="#dfe6e8" /><ellipse cx="32" cy="0" rx="19" ry="3.500" fill="#8f5a34" /></g>;
export const Counter = () => (
  <>
    <rect x="110" y="524" width="580" height="106" className="counter" /><path d="M255 524v106M400 524v106M545 524v106" stroke="#000" strokeOpacity=".12" strokeWidth="2" />
    <rect x="96" y="506" width="608" height="18" rx="3" fill="#cfd7d9" /><rect x="96" y="506" width="608" height="5" rx="2" fill="#f4f8f8" />
  </>
);
/** The roadside tea cart. */
export const Cart = () => (
  <>
    <rect x="96" y="506" width="608" height="18" rx="3" fill="#cfd7d9" /><rect x="96" y="506" width="608" height="5" rx="2" fill="#f4f8f8" />
    <rect x="112" y="524" width="576" height="66" fill="#2f7f74" /><path d="M112 536h576M112 578h576" stroke="#f3cf7a" strokeWidth="4" /><path d="M256 536v42M400 536v42M544 536v42" stroke="#1f5f57" strokeWidth="4" />
    {[208, 592].map((x) => <g key={x} fill="none" stroke="#3a3330"><circle cx={x} cy="588" r="42" strokeWidth="9" /><path strokeWidth="5" d={`M${x - 42} 588h84M${x} 546v84M${x - 29} 559l58 58M${x + 29} 559l-58 58`} /><circle cx={x} cy="588" r="9" fill="#8d9698" stroke="none" /></g>)}
  </>
);

const hole = (x: number, y: number, w: number, h: number) => `M${x} ${y}v${h}h${w}v${-h}z`;
const PANES = [30, 168, 520, 658];
/** Side of a city bus with an open door and see-through windows, so the inside has real depth. */
export function BusSide({ body, band }: { body: string; band: string }) {
  return (
    <>
      <path fillRule="evenodd" fill={body} d={`M2 250h816a22 22 0 0 1 22 22v314H-20V272a22 22 0 0 1 22-22z${hole(306, 262, 188, 324)}${PANES.map((x) => hole(x, 288, 118, 140)).join("")}`} />
      <path d="M-20 462h326v34H-20zM494 462h346v34H494z" fill={band} />
      {PANES.map((x) => <g key={x}><rect x={x} y="288" width="118" height="140" fill="#a9c6cf" opacity=".28" /><path d={`M${x} 350h118M${x} 384h118M${x} 402h118`} stroke="#4c5d63" strokeWidth="4" /><rect x={x} y="288" width="118" height="140" rx="3" fill="none" stroke="#26343a" strokeWidth="6" /><path d={`M${x + 22} 338l22-36`} stroke="#fff" strokeOpacity=".5" strokeWidth="7" /></g>)}
      <path d="M306 262v324M494 262v324M306 262h188" fill="none" stroke="#26343a" strokeWidth="5" /><path d="M296 286v240M504 286v240" stroke="#e2e8e9" strokeWidth="6" strokeLinecap="round" />
      <path d="M306 574h188v26H306z" fill="#7b858a" /><path d="M306 576h188" stroke="#d9dfe0" strokeWidth="5" />
      {[150, 650].map((x) => <g key={x}><path d={`M${x - 62} 588a62 62 0 0 1 124 0z`} fill="#1a1f21" /><circle cx={x} cy="588" r="48" fill="#23292b" /><circle cx={x} cy="588" r="23" fill="#aab6ba" /><circle cx={x} cy="588" r="8" fill="#59686e" /></g>)}
    </>
  );
}
/** What the conductor stands behind. */
export const BusRail = () => <><rect x="262" y="508" width="276" height="100" rx="12" fill="#2f5f86" /><path d="M262 540h276" stroke="#264d6d" strokeWidth="5" /><path d="M250 508h300" stroke="#e9b949" strokeWidth="11" strokeLinecap="round" /><rect x="452" y="468" width="46" height="36" rx="5" fill="#2a3033" /><rect x="458" y="474" width="34" height="15" fill="#b9e0c0" /><path d="M466 468v-13h18v13" fill="#fff" stroke="#b9c4c7" /></>;

/** Front of an auto. With `open`, the windscreen is clear enough to talk through. */
export function AutoFront({ body, open }: { body: string; open?: boolean }) {
  const hood = "#e8b92e";
  return (
    <>
      <path fillRule="evenodd" fill={hood} d={`M214 330c0-60 60-84 186-84s186 24 186 84v170H214z${hole(254, 294, 292, 176)}`} />
      <rect x="254" y="294" width="292" height="176" fill={open ? "#cfe3ea" : "#7f9aa3"} opacity={open ? 0.12 : 1} />{!open && <path d="M254 420h292v50H254z" fill="#4b3a33" />}
      <rect x="249" y="289" width="302" height="186" rx="10" fill="none" stroke="#26343a" strokeWidth="11" /><path d="M272 458l58-150M296 458l40-104" stroke="#fff" strokeOpacity=".2" strokeWidth="10" />
      <path d="M206 476h388l18 84c4 24-12 34-34 34H222c-22 0-38-10-34-34z" fill={body} /><path d="M200 506h400" stroke={hood} strokeWidth="10" />
      <circle cx="400" cy="536" r="24" fill="#f7f3dc" stroke="#aab6ba" strokeWidth="6" /><rect x="232" y="528" width="42" height="18" rx="9" fill="#e07b2a" /><rect x="526" y="528" width="42" height="18" rx="9" fill="#e07b2a" />
      <path d="M352 594c0-30 96-30 96 0z" fill="#59686e" /><rect x="376" y="574" width="48" height="56" rx="16" fill="#23292b" /><rect x="198" y="584" width="40" height="44" rx="10" fill="#23292b" /><rect x="562" y="584" width="40" height="44" rx="10" fill="#23292b" />
      <path d="M244 330l-40-10M556 330l40-10" stroke="#3a4549" strokeWidth="6" /><rect x="176" y="302" width="30" height="42" rx="6" fill="#3a4549" /><rect x="594" y="302" width="30" height="42" rx="6" fill="#3a4549" />
    </>
  );
}

export const Pump = ({ x, fill }: { x: number; fill: string }) => (
  <g transform={`translate(${x} 300)`}>
    <rect width="120" height="300" rx="10" fill="#f4f7f7" /><rect width="120" height="54" rx="10" fill={fill} /><rect y="40" width="120" height="14" fill={fill} />
    <rect x="16" y="72" width="88" height="66" rx="5" fill="#26343a" /><path d="M28 92h64M28 108h64M28 124h40" stroke="#b9e0c0" strokeWidth="6" />
    <rect x="16" y="160" width="88" height="110" rx="5" fill="#dfe6e7" /><path d="M30 178v44c0 26 26 26 26 0v-30" fill="none" stroke="#23292b" strokeWidth="7" strokeLinecap="round" /><rect x="44" y="172" width="42" height="18" rx="5" fill={fill} />
  </g>
);
/** The learner's car, pulled up at the pumps. */
export const Car = () => (
  <>
    <path d="M250 632v-70c0-30 26-52 60-52h180c34 0 60 22 60 52v70z" fill="#d6dcde" /><path d="M300 512c10-6 190-6 200 0" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
    <rect x="266" y="556" width="64" height="24" rx="10" fill="#fff8e0" stroke="#9aa6aa" strokeWidth="3" /><rect x="470" y="556" width="64" height="24" rx="10" fill="#fff8e0" stroke="#9aa6aa" strokeWidth="3" /><rect x="346" y="562" width="108" height="26" rx="6" fill="#4b5659" /><rect x="352" y="596" width="96" height="20" rx="3" fill="#fff" stroke="#9aa6aa" />
  </>
);

/** Far side of the bus: windows onto the street, seat backs and hanging straps. */
export const BusCabin = () => (
  <>
    {[136, 226, 316, 406, 496, 586].map((x) => <g key={x}><rect x={x} y="276" width="80" height="96" rx="5" fill="#bfe0e8" stroke="#6d7a7d" strokeWidth="4" /><path d={`M${x} 334h80M${x} 350h80`} stroke="#6d7a7d" strokeWidth="3" /></g>)}
    {[132, 222, 498, 588].map((x) => <g key={x}><rect x={x} y="396" width="78" height="114" rx="12" fill="#2f5f86" /><path d={`M${x + 8} 412h62`} stroke="#5a8bb0" strokeWidth="6" strokeLinecap="round" /></g>)}
    <path d="M130 258h540" stroke="#e9b949" strokeWidth="6" />{[170, 260, 540, 630].map((x) => <path key={x} d={`M${x} 258v18l-9 20h18l-9-20`} fill="none" stroke="#e8e4d6" strokeWidth="4" />)}
  </>
);
/** Office at the back of the petrol station. */
export const PumpOffice = () => (
  <>
    <rect x="130" y="238" width="540" height="272" fill="#e6ebea" /><rect x="130" y="238" width="540" height="34" fill="#c4281c" /><rect x="130" y="272" width="540" height="7" fill="#1f4e79" />
    <rect x="156" y="304" width="150" height="112" fill="#7fa3b0" stroke="#fff" strokeWidth="7" /><path d="M231 304v112M176 396l34-72" stroke="#fff" strokeOpacity=".7" strokeWidth="6" />
    <rect x="516" y="304" width="96" height="206" fill="#5b7f8e" stroke="#fff" strokeWidth="7" /><path d="M596 412v26" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
    <path d="M160 510v-62h30v62zM202 510v-62h30v62z" fill="#c4281c" /><path d="M164 470h22M206 470h22" stroke="#fff" strokeWidth="8" /><rect x="636" y="430" width="24" height="80" rx="6" fill="#c4281c" />
  </>
);
