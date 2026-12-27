import type { ReactNode } from "react";
import type { City, PlaceId } from "../content/places.ts";
import type { Who } from "./Art";
import { Good } from "./Goods";
import { Bag, Glass, Pile, Plank, SHOPS, Top, at, type Shop } from "./Shops";
// What makes each city's street its own: shops the others don't have, and other people, colours, layouts and things on the pavement where they share one.

type Form = Parameters<typeof Good>[0]["form"];
/** Real products on a shelf, three on each side of the person. */
const Shelf = ({ y, form, from = 0, wood, k = 1 }: { y: number; form: Form; from?: number; wood?: string; k?: number }) => <><Plank y={y} fill={wood} />{at([136, 190, 244, 510, 564, 618], (_, i) => <g transform={`translate(0 ${y - 4 - 66 * k}) scale(${k})`}><Good form={form} i={(i + from) % 6} /></g>)}</>;
const Show = ({ xs, y, form, k = 1, from = 0 }: { xs: number[]; y: number; form: Form; k?: number; from?: number }) => at(xs, (_, i) => <g transform={`translate(${-22 * k} ${y - 66 * k}) scale(${k})`}><Good form={form} i={(i + from) % 6} /></g>);
const MenuBoard = ({ x, y = 254, w = 156, fill = "#26343a", edge = "#f3cf7a" }: { x: number; y?: number; w?: number; fill?: string; edge?: string }) => <><rect x={x} y={y} width={w} height="112" rx="4" fill={fill} stroke={edge} strokeWidth="5" />{[24, 46, 68, 90].map((d, i) => <path key={d} d={`M${x + 16} ${y + d}h${w - 76 - (i % 2) * 16}M${x + w - 40} ${y + d}h24`} stroke={i ? "#fff" : edge} strokeWidth="6" strokeLinecap="round" />)}</>;
const Tiles = ({ line }: { line: string }) => <path d="M130 286h540M130 334h540M130 382h540M130 430h540M130 478h540M178 238v272M226 238v272M274 238v272M526 238v272M574 238v272M622 238v272" stroke={line} strokeWidth="3" />;
const Vapour = ({ xs, y }: { xs: number[]; y: number }) => <>{xs.map((x) => <path key={x} d={`M${x} ${y}c-8-10 8-15 0-26`} fill="none" stroke="#fff" strokeOpacity=".85" strokeWidth="5" strokeLinecap="round" />)}</>;
const Garland = ({ x, a, b, y = 238, n = 9 }: { x: number; a: string; b: string; y?: number; n?: number }) => <>{Array.from({ length: n }, (_, k) => <circle key={k} cx={x} cy={y + 12 + k * 19} r="10" fill={k % 3 === 2 ? b : a} stroke="#000" strokeOpacity=".12" strokeWidth="2" />)}</>;
const Handi = ({ x, y, k = 1, fill = "#b5713a" }: { x: number; y: number; k?: number; fill?: string }) => <g transform={`translate(${x} ${y}) scale(${k})`}><path d="M-52-58C-78-20-50 0-30 0h60c20 0 48-20 22-58z" fill={fill} /><path d="M-56-60h112" stroke="#8a4f22" strokeWidth="9" strokeLinecap="round" /><path d="M-44-66c10-20 78-20 88 0z" fill="#c98a4a" /><circle cy="-82" r="6" fill="#8a4f22" /><path d="M-50-36c-2 12 6 22 16 26" fill="none" stroke="#fff" strokeOpacity=".4" strokeWidth="6" strokeLinecap="round" /></g>;

/* Things on the pavement. Drawn round x 0, standing on y 624. */
const Plant = ({ tall }: { tall?: boolean }) => <><path d="M-26 580h52l-7 44h-38z" fill="#b5623a" /><path d="M-30 574h60v12h-60z" fill="#c9744a" /><g fill="none" stroke="#4c8a45" strokeWidth="9" strokeLinecap="round"><path d={tall ? "M0 574C-4 520-20 490-34 470M0 574C2 510 0 480 2 440M0 574C4 520 20 490 36 474" : "M0 574c-6-24-18-36-32-40M0 574c0-34 0-46 2-60M0 574c6-24 18-34 32-38"} /></g></>;
const Cans = () => <>{[[-22, 624], [22, 624], [0, 552]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}><rect x="-20" y="-62" width="40" height="60" rx="9" fill="#5aa3cf" /><path d="M-20-44h40M-20-24h40" stroke="#3f83ad" strokeWidth="4" /><rect x="-8" y="-72" width="16" height="12" fill="#e9eef0" /><path d="M-12-54v44" stroke="#fff" strokeOpacity=".5" strokeWidth="5" strokeLinecap="round" /></g>)}</>;
const Cylinder = () => <><path d="M-28 520c0-22 56-22 56 0v92c0 14-56 14-56 0z" fill="#c4281c" /><path d="M-28 566h56" stroke="#8f1c14" strokeWidth="5" /><path d="M-14 502v-16h28v16" fill="none" stroke="#8f1c14" strokeWidth="7" /><path d="M-18 526v70" stroke="#fff" strokeOpacity=".35" strokeWidth="7" strokeLinecap="round" /></>;
const Stand = ({ fill, edge }: { fill: string; edge: string }) => <><path d="M-30 606l-6 20M30 606l6 20" stroke="#59686e" strokeWidth="7" strokeLinecap="round" /><rect x="-40" y="474" width="80" height="134" rx="4" fill={fill} stroke={edge} strokeWidth="5" /><path d="M-24 498h48M-24 520h30M-24 542h38M-24 564h26M-24 586h34" stroke={edge} strokeWidth="7" strokeLinecap="round" /></>;
const Crates = ({ a, b }: { a: string; b: string }) => <>{[[a, 582], [b, 540], [a, 498]].map(([c, y], i) => <g key={y}><path d={`M${-42 + i * 3} ${y}h84v42h-84z`} fill={c as string} /><path d={`M${-34 + i * 3} ${(y as number) + 14}h68M${-34 + i * 3} ${(y as number) + 28}h68`} stroke="#000" strokeOpacity=".2" strokeWidth="6" /></g>)}</>;
const Chair = ({ fill }: { fill: string }) => <><path d="M-30 624l6-64M30 624l-6-64M-26 560h52" stroke={fill} strokeWidth="9" strokeLinecap="round" /><path d="M-30 556h60v14h-60z" fill={fill} /><path d="M-28 556l-4-76h64l-4 76" fill="none" stroke={fill} strokeWidth="9" strokeLinejoin="round" /><path d="M-10 484v66M10 484v66" stroke={fill} strokeWidth="8" /></>;
const Stack = () => <>{[["#8a4f86", 604, -2], ["#c4533a", 582, 4], ["#24425e", 560, -4], ["#f2c230", 538, 3], ["#2f7d6a", 516, -2], ["#8a6239", 494, 5]].map(([c, y, x]) => <g key={y}><rect x={-38 + (x as number)} y={y} width="76" height="21" rx="2" fill={c as string} /><path d={`M${-34 + (x as number)} ${(y as number) + 17}h70`} stroke="#f4ecd8" strokeWidth="4" /></g>)}</>;
const Pots = () => <><path d="M-34 582c-10 22 0 42 14 42h40c14 0 24-20 14-42z" fill="#aab6ba" /><path d="M-36 580h72" stroke="#dfe6e8" strokeWidth="8" strokeLinecap="round" /><path d="M-26 544c-8 16 0 32 10 32h32c10 0 18-16 10-32z" fill="#c99a3e" /><path d="M-28 542h56" stroke="#e3bd6a" strokeWidth="7" strokeLinecap="round" /></>;
const Bucket = ({ fill, blooms }: { fill: string; blooms: string }) => <><g stroke="#4c8a45" strokeWidth="5" strokeLinecap="round"><path d="M-10 570l-14-60M0 570v-76M10 570l16-58" /></g>{[[-24, 506], [0, 490], [26, 508], [-10, 524], [14, 526]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="14" fill={blooms} /><path d={`M${x! - 6} ${y}q6-9 12 0`} fill="none" stroke="#000" strokeOpacity=".25" strokeWidth="3" /></g>)}<path d="M-30 562h60l-6 62h-48z" fill={fill} /><path d="M-26 582h52" stroke="#000" strokeOpacity=".2" strokeWidth="4" /></>;
const both = (draw: (i: number) => ReactNode) => at([54, 746], (_, i) => draw(i));

const NEW: Partial<Record<PlaceId, Shop>> = {
  mess: {
    room: "#dfe8d2",
    inside: <><Tiles line="#c6d4b6" /><MenuBoard x={134} fill="#1d5c4a" /><path d="M130 452h166M504 346h166M504 452h166" stroke="#98a5a9" strokeWidth="8" />
      {at([160, 214, 268], () => <><path d="M-20 398h40l-3 50h-34z" fill="#c3ccd0" /><path d="M-22 398h44" stroke="#eef2f3" strokeWidth="6" strokeLinecap="round" /></>)}
      {at([534, 586, 638], (_, i) => <><path d={`M-18 342v-${46 + i % 2 * 12}h36v${46 + i % 2 * 12}z`} fill="#c99a3e" /><path d="M-12 304v32" stroke="#fff" strokeOpacity=".5" strokeWidth="5" strokeLinecap="round" />{[0, 1, 2, 3].map((k) => <ellipse key={k} cy={444 - k * 9} rx="24" ry="6" fill={k % 2 ? "#aab6ba" : "#e3e9ea"} />)}</>)}</>,
    front: <><rect x="110" y="520" width="580" height="110" fill="#c9b08a" /><path d="M255 524v106M400 524v106M545 524v106" stroke="#a88a5c" strokeWidth="4" /><Top fill="#e6e0d0" />
      <g transform="translate(130 452)"><path d="M0 44C20 18 150 14 186 40c4 12-20 16-60 18C70 62 10 60 0 44z" fill="#4f9150" /><path d="M8 48c50-8 120-10 172-6" fill="none" stroke="#a9cf8c" strokeWidth="4" /><path d="M66 46c0-30 56-30 56 0z" fill="#fdfbf0" /><circle cx="40" cy="42" r="9" fill="#c9823a" /><circle cx="22" cy="46" r="7" fill="#6a9a3e" /><circle cx="140" cy="38" r="9" fill="#f0cf45" /><circle cx="162" cy="42" r="8" fill="#fffdf5" /></g>
      {at([350], () => <><path d="M-24 456h48l-4 50h-40z" fill="#aab6ba" /><ellipse cy="456" rx="24" ry="6" fill="#c9702c" /><path d="M-24 450c0-34 48-34 48 0" fill="none" stroke="#7b858a" strokeWidth="4" /></>)}</>,
    side: both((i) => i ? <Pots /> : <><rect x="-30" y="560" width="60" height="64" fill="#8a6239" />{[0, 1, 2].map((k) => <path key={k} d={`M-44 ${556 - k * 14}c20-16 70-16 88-2-14 14-70 16-88 2z`} fill={k % 2 ? "#5b9f58" : "#4f9150"} />)}</>),
    served: <g transform="translate(440 438) scale(1.200)"><Good form="leaf" i={0} /></g>,
  },
  flowers: {
    room: "#7f9a6b",
    inside: <>{[148, 182, 216, 250, 284].map((x, i) => <Garland key={x} x={x} a={["#fffef6", "#f08a1d", "#f2c230", "#fffef6", "#c4283a"][i]!} b={["#c4283a", "#f2c230", "#5b8f3f", "#f08a1d", "#fffef6"][i]!} n={8 + i % 3} />)}{[516, 550, 584, 618, 652].map((x, i) => <Garland key={x} x={x} a={["#f2c230", "#fffef6", "#c4283a", "#f08a1d", "#fffef6"][i]!} b={["#c4283a", "#5b8f3f", "#fffef6", "#f2c230", "#c4283a"][i]!} n={10 - i % 3} />)}</>,
    front: <><path d="M84 626l22-116h588l22 116z" fill="#7a5a3a" /><Top fill="#a87a48" />
      {at([160, 270, 530], (_, i) => <>{i === 0 ? <Pile x={0} y={486} r={11} fill="#fffef6" rows={3} /> : i === 1 ? <Pile x={0} y={486} r={12} fill="#f2a51d" rows={3} /> : <Pile x={0} y={486} r={12} fill="#c4283a" rows={3} />}<path d="M-50 484h100l-10 24h-80z" fill="#c39a63" /><path d="M-46 494h92" stroke="#8a6239" strokeWidth="4" /></>)}
      {at([170, 285, 400, 515, 630], (_, i) => <><path d="M-46 566h92l-10 52h-72z" fill="#c39a63" /><path d="M-42 584h84M-38 602h76" stroke="#8a6239" strokeWidth="4" /><Pile x={0} y={562} r={11} fill={["#e58aa8", "#fffef6", "#f2c230", "#fffef6", "#f08a1d"][i]!} rows={2} /></>)}</>,
    side: both((i) => <Bucket fill={i ? "#2d6f95" : "#c4533a"} blooms={i ? "#e58aa8" : "#c4283a"} />),
    served: <g transform="translate(456 432) scale(1.200)"><Good form="flower" i={0} /></g>,
  },
  curry: {
    room: "#f1d9b8",
    inside: <><MenuBoard x={134} fill="#7a1f1a" edge="#ffd23f" /><MenuBoard x={510} fill="#7a1f1a" edge="#ffd23f" /><Shelf y={452} form="tub" wood="#8a5a3a" k={0.95} /></>,
    front: <Glass base="#c4501c">
      {at([170, 252, 340, 426, 520, 604], (_, i) => <><path d="M-36 566h72l-4 28h-64z" fill="#aab6ba" /><ellipse cy="566" rx="36" ry="10" fill="#e3e9ea" /><ellipse cy="566" rx="30" ry="7" fill={["#ecc04a", "#b8602a", "#5a3040", "#6f8f3a", "#a8391c", "#fffdf5"][i]} /><path d="M10 564l18-28" stroke="#7b858a" strokeWidth="5" strokeLinecap="round" /></>)}
    </Glass>,
    side: both((i) => i ? <Cylinder /> : <Stand fill="#fff3cf" edge="#c4501c" />),
    served: <g transform="translate(456 432) scale(1.150)"><Good form="tub" i={0} /></g>,
  },
  momos: {
    room: "#8d7a63",
    inside: <><MenuBoard x={134} fill="#fff3cf" edge="#c4281c" /><g>{at([536, 590, 644], (_, i) => <><path d="M0 238v24" stroke="#2f3638" strokeWidth="3" /><ellipse cy="284" rx="22" ry="24" fill={i % 2 ? "#f2b23a" : "#c4281c"} /><path d="M-10 262v44M0 260v48M10 262v44" stroke="#000" strokeOpacity=".18" strokeWidth="2" /><path d="M0 308v14" stroke="#f2c230" strokeWidth="5" /></>)}</g><Shelf y={452} form="steam" wood="#5a4a40" k={0.95} /></>,
    front: <><rect x="112" y="524" width="576" height="70" fill="#c4281c" /><path d="M112 536h576M112 582h576" stroke="#ffe9a6" strokeWidth="4" />{[180, 290, 400, 510, 620].map((x) => <path key={x} d={`M${x - 20} 572c-2-20 12-24 20-30 8 6 22 10 20 30z`} fill="#fff3cf" />)}{[208, 592].map((x) => <g key={x}><circle cx={x} cy="604" r="24" fill="#2a3033" /><circle cx={x} cy="604" r="10" fill="#aab6ba" /></g>)}<Top />
      {at([178, 272], (_, i) => <>{[0, 1, 2].slice(i).map((k) => <g key={k}><rect x="-42" y={478 - k * 24} width="84" height="24" rx="4" fill={k % 2 ? "#c3ccd0" : "#dfe6e8"} stroke="#98a5a9" strokeWidth="2" /><path d={`M-30 ${490 - k * 24}h.1M-10 ${490 - k * 24}h.1M10 ${490 - k * 24}h.1M30 ${490 - k * 24}h.1`} stroke="#7b858a" strokeWidth="5" strokeLinecap="round" /></g>)}</>)}<Vapour xs={[256, 286]} y={448} />
      {at([348, 520], (_, i) => <><rect x="-12" y="462" width="24" height="44" rx="6" fill={i ? "#fff" : "#c4281c"} /><path d="M-5 462l5-14 5 14z" fill={i ? "#dfe6e8" : "#8f1c14"} /></>)}</>,
    side: both((i) => i ? <Cylinder /> : <Chair fill="#c4281c" />),
    served: <g transform="translate(452 432) scale(1.150)"><Good form="steam" i={0} /></g>,
  },
  metro: {
    room: "#dfe5e8",
    inside: <><rect x="130" y="238" width="540" height="30" fill="#c4281c" />
      <rect x="138" y="288" width="152" height="150" rx="3" fill="#fff" stroke="#9fb2ba" strokeWidth="4" /><g fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"><path d="M160 306v40l40 34v44" stroke="#f2c230" /><path d="M150 392h50l40-34h40" stroke="#2a6fb8" /><path d="M176 310l84 26v80" stroke="#6b4a9a" /><path d="M152 336l72-24 52 6" stroke="#c4281c" /></g>{[[200, 380], [160, 346], [240, 358], [260, 336], [224, 312]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="6" fill="#fff" stroke="#26343a" strokeWidth="3" />)}
      <rect x="512" y="288" width="146" height="60" rx="3" fill="#20292c" /><path d="M526 308h62M526 328h48" stroke="#ffbe3d" strokeWidth="7" strokeDasharray="7 3" /><path d="M622 308h22M622 328h22" stroke="#ffbe3d" strokeWidth="7" strokeDasharray="7 3" />
      <rect x="512" y="370" width="146" height="76" rx="12" fill="#e9eef0" stroke="#aab6ba" strokeWidth="3" /><path d="M512 426h146" stroke="#f2c230" strokeWidth="8" />{[526, 570, 614].map((x) => <rect key={x} x={x} y="382" width="32" height="28" rx="3" fill="#4d626c" />)}</>,
    front: <><rect x="296" y="300" width="208" height="206" fill="#d9f0f7" opacity=".1" /><path d="M296 300h208M296 300v206M504 300v206" stroke="#8fa5ae" strokeWidth="6" fill="none" /><circle cx="400" cy="478" r="14" fill="#53616b" /><path d="M394 472h12M394 478h12M394 484h12" stroke="#aab6ba" strokeWidth="2" />
      <rect x="110" y="520" width="580" height="110" fill="#aab6ba" /><rect x="110" y="544" width="580" height="16" fill="#c4281c" /><rect x="110" y="560" width="580" height="8" fill="#f2c230" /><path d="M255 572v58M400 572v58M545 572v58" stroke="#8d9a9e" strokeWidth="4" /><Top fill="#e9eded" />
      <g transform="translate(160 430)"><rect width="104" height="66" rx="5" fill="#2a3033" /><rect x="7" y="7" width="90" height="50" fill="#6fa3bf" /><path d="M52 66v12M32 78h40" stroke="#2a3033" strokeWidth="8" /></g><g transform="translate(570 452)"><path d="M0 54l10-46h60l10 46z" fill="#26343a" /><rect x="18" y="16" width="44" height="20" rx="3" fill="#7fd0a0" /></g></>,
    served: <g transform="translate(440 458)"><rect width="78" height="48" rx="6" fill="#2a6fb8" /><path d="M0 14h78" stroke="#f2c230" strokeWidth="7" /><rect x="10" y="26" width="18" height="13" rx="2" fill="#f3dfb4" /><path d="M38 32h28" stroke="#fff" strokeWidth="4" /></g>,
  },
  books: {
    room: "#d9c7a5",
    inside: <>{[312, 384, 456].map((y, r) => <g key={y}><Plank y={y} fill="#7a5638" />{at([132, 146, 161, 174, 190, 204, 220, 234, 249, 264, 278, 508, 522, 538, 551, 566, 581, 596, 610, 624, 640, 654], (_, i) => { const h = 44 + (i * 7 + r * 11) % 16; return <><rect y={y - 4 - h} width="13" height={h} rx="1" fill={["#c4533a", "#24425e", "#f2c230", "#2f7d6a", "#8a4f86", "#f4ecd8", "#8a6239"][(i + r * 3) % 7]} /><path d={`M3 ${y - h + 6}h7M3 ${y - 14}h7`} stroke="#fff" strokeOpacity=".7" strokeWidth="2.500" /></>; })}</g>)}</>,
    front: <><rect x="110" y="520" width="580" height="110" fill="#8a6239" /><path d="M122 540h556M122 584h556" stroke="#6b4a28" strokeWidth="5" /><Show xs={[160, 232, 304, 376, 448, 520, 592, 650]} y={582} form="book" k={0.62} /><Show xs={[160, 232, 304, 376, 448, 520, 592, 650]} y={626} form="book" k={0.62} from={3} /><Top fill="#b98a55" />
      {at([168, 262, 540], (_, i) => <>{[0, 1, 2, 3].slice(i % 2).map((k) => <g key={k}><rect x={-38 + (k * 5) % 9} y={490 - k * 17} width="76" height="16" rx="2" fill={["#2f7d6a", "#c4533a", "#f2c230", "#24425e"][(k + i) % 4]} /><path d={`M${-34 + (k * 5) % 9} ${503 - k * 17}h70`} stroke="#f4ecd8" strokeWidth="3" /></g>)}</>)}</>,
    side: both(() => <Stack />),
    served: <g transform="translate(456 432) scale(1.150)"><Good form="book" i={0} /></g>,
  },
  fish: {
    room: "#7f9fa8",
    inside: <><path d="M160 238v50M160 288l-26 40M160 288l26 40" stroke="#59686e" strokeWidth="4" fill="none" /><path d="M126 328h68c-6 20-62 20-68 0z" fill="#aab6ba" /><rect x="146" y="254" width="28" height="34" rx="4" fill="#dfe6e8" /><path d="M160 262v14" stroke="#c4281c" strokeWidth="4" />
      <path d="M208 262q44 40 88 0M504 262q44 44 82 6 40 40 84-6" fill="none" stroke="#5f8f9a" strokeWidth="4" strokeDasharray="7 6" /><path d="M208 282q44 40 88 0M504 282q44 44 82 6 40 40 84-6" fill="none" stroke="#5f8f9a" strokeWidth="4" strokeDasharray="7 6" />
      <Shelf y={440} form="fish" wood="#59686e" k={1} /></>,
    front: <><rect x="110" y="520" width="580" height="110" fill="#5f8fa8" /><path d="M110 552h580M110 588h580M182 520v110M254 520v110M326 520v110M400 520v110M474 520v110M546 520v110M618 520v110" stroke="#4c7a92" strokeWidth="3" /><Top fill="#e3e9ea" />
      <path d="M118 506c10-22 40-14 60-20 30-10 50 4 80-2 30-8 40 6 66 2 24-4 40 6 44 20z" fill="#e8f4f8" stroke="#c3d9e0" strokeWidth="2" />
      {[[170, 478, -6], [262, 474, 4], [214, 492, -2]].map(([x, y, a]) => <g key={x} transform={`translate(${x} ${y}) rotate(${a})`}><path d="M-46 0c20-20 60-20 80 0-20 20-60 20-80 0z" fill="#6f8794" /><path d="M-46 0c20 20 60 20 80 0z" fill="#dbe6ea" /><path d="M30 0l18-14v28z" fill="#6f8794" /><circle cx="-34" cy="-2" r="3" fill="#1d2629" /></g>)}
      <g transform="translate(330 470)"><path d="M0 26h50v10H0z" fill="#a87a48" /><path d="M8 24L48 2l4 12-34 14z" fill="#c3ccd0" /><path d="M48 4l20-10" stroke="#5a3a24" strokeWidth="9" strokeLinecap="round" /></g></>,
    side: both((i) => i ? <Crates a="#3a6ea5" b="#c4533a" /> : <><rect x="-44" y="540" width="88" height="84" rx="6" fill="#e9eef0" stroke="#aab6ba" strokeWidth="3" /><path d="M-48 534h96v18h-96z" fill="#2a6fb8" /><path d="M-30 580h60" stroke="#2a6fb8" strokeWidth="8" /></>),
    served: <Bag fill="#2f3a3f" />,
  },
  sundal: {
    room: "#e6cf9a",
    inside: <><path d="M138 246h152M510 246h152" stroke="#59686e" strokeWidth="5" />{at([150, 180, 210, 240, 270, 522, 552, 582, 612, 642], (_, i) => <g transform={`translate(0 ${262 + (i % 2) * 16})`}><path d="M0-16v90" stroke="#b98a55" strokeWidth="3" /><g>{[0, 90, 180, 270].map((a) => <path key={a} d="M0 0l16-6-6 16z" fill={["#c4281c", "#2a6fb8", "#f2c230", "#2f8a4e"][(i + a / 90) % 4]} transform={`rotate(${a})`} />)}</g><circle r="3" fill="#fff" /></g>)}<Shelf y={448} form="cone" wood="#8a5a3a" k={1} /></>,
    front: <><path d="M112 524h576v62H112z" fill="#2a8aa0" /><path d="M112 560q24-18 48 0t48 0 48 0 48 0 48 0 48 0 48 0 48 0 48 0 48 0 48 0 48 0" fill="none" stroke="#fff" strokeWidth="5" />{[208, 592].map((x) => <g key={x} fill="none" stroke="#3a3330"><circle cx={x} cy="590" r="40" strokeWidth="8" /><path strokeWidth="4" d={`M${x - 40} 590h80M${x} 550v80M${x - 28} 562l56 56M${x + 28} 562l-56 56`} /></g>)}<Top fill="#e6d2a8" />
      <path d="M130 506h124l-10-40H140z" fill="#c3ccd0" /><Pile x={192} y={466} r={9} fill="#e3bd72" rows={3} /><path d="M176 440l12 6M202 436l10 8" stroke="#b7cc4a" strokeWidth="5" strokeLinecap="round" />
      <path d="M284 494h100l-14 12h-72z" fill="#2a3033" /><ellipse cx="334" cy="494" rx="50" ry="9" fill="#e2a93a" />{[312, 336, 358].map((x) => <ellipse key={x} cx={x} cy="491" rx="12" ry="5" fill="#c9772a" />)}<Vapour xs={[322, 348]} y={476} /></>,
    side: both((i) => i ? <><path d="M0 620V420" stroke="#b98a55" strokeWidth="6" />{[[-20, 430, "#c4281c"], [18, 416, "#f2c230"], [-4, 388, "#2a6fb8"], [26, 456, "#2f8a4e"], [-26, 468, "#e58aa8"]].map(([x, y, c]) => <g key={y}><ellipse cx={x} cy={y} rx="18" ry="22" fill={c as string} /><path d={`M${(x as number) - 7} ${(y as number) - 10}q3-6 8-6`} fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="3" strokeLinecap="round" /></g>)}</> : <Chair fill="#2a6fb8" />),
    served: <g transform="translate(460 430) scale(1.150)"><Good form="cone" i={0} /></g>,
  },
  bangles: {
    room: "#f0c9d2",
    inside: <>{[276, 322, 368, 414].map((y, r) => <g key={y}>{[134, 508].map((x) => <path key={x} d={`M${x} ${y}h158`} stroke="#c79a2c" strokeWidth="6" strokeLinecap="round" />)}{at([142, 152, 162, 172, 186, 196, 206, 216, 230, 240, 250, 260, 274, 284, 516, 526, 536, 546, 560, 570, 580, 590, 604, 614, 624, 634, 648, 658], (_, i) => <ellipse cy={y} rx="5" ry="19" fill="none" stroke={["#c4281c", "#e6b93f", "#2f8a4e", "#b0305c", "#2a6fb8", "#f08a1d", "#6b4a9a"][(r * 3 + (i >> 2)) % 7]} strokeWidth="5" />)}</g>)}<path d="M130 462h166M504 462h166" stroke="#c79a2c" strokeWidth="6" /></>,
    front: <><rect x="110" y="520" width="580" height="110" fill="#8a3f7d" />{at([150, 212, 274, 336, 400, 464, 526, 588, 650], (_, i) => <><path d="M-26 616v-46c0-34 52-34 52 0v46z" fill={i % 2 ? "#7a2f6d" : "#6b255f"} /><path d="M-26 616v-46c0-34 52-34 52 0v46" fill="none" stroke="#e6b93f" strokeWidth="4" /></>)}<Top fill="#e6c9a0" /><Show xs={[156, 216, 276, 336, 520]} y={508} form="bangle" k={1.05} /></>,
    side: both((i) => <><path d="M0 430v190M-26 622h52" stroke="#6b5442" strokeWidth="8" strokeLinecap="round" />{Array.from({ length: 11 }, (_, k) => <ellipse key={k} cy={450 + k * 15} rx="27" ry="8" fill="none" stroke={["#c4281c", "#e6b93f", "#2f8a4e", "#b0305c", "#2a6fb8"][(k + i * 2) % 5]} strokeWidth="8" />)}</>),
    served: <g transform="translate(456 432) scale(1.150)"><Good form="bangle" i={1} /></g>,
  },
  biryani: {
    room: "#e3c39a",
    inside: <><MenuBoard x={510} y={250} fill="#1f5c46" edge="#f3cf7a" /><path d="M134 350c0-46 40-60 78-92 38 32 78 46 78 92v98H134z" fill="#c98a4a" /><path d="M148 352c0-38 34-50 64-76 30 26 64 38 64 76v96H148z" fill="#f4e3c0" /><path d="M176 448v-60c0-26 72-26 72 0v60z" fill="#c4783a" /><path d="M212 276v26" stroke="#8a4f22" strokeWidth="4" /><path d="M198 302h28l-6 26h-16z" fill="#f2c230" />
      <path d="M130 452h166M504 452h166" stroke="#8a5a3a" strokeWidth="8" /><Handi x={550} y={446} k={0.6} /><Handi x={626} y={446} k={0.6} fill="#c3843f" /></>,
    front: <><rect x="110" y="520" width="580" height="110" fill="#1f5c46" />{at([174, 264, 354, 446, 536, 626], () => <path d="M-34 618v-38c0-22 20-26 34-42 14 16 34 20 34 42v38z" fill="none" stroke="#f3cf7a" strokeWidth="4" />)}<Top fill="#efe4cd" /><Handi x={186} y={506} k={1.1} /><path d="M126 458c30 14 90 14 120 0" fill="none" stroke="#c4281c" strokeWidth="11" /><Vapour xs={[172, 204]} y={408} /><Show xs={[318, 540]} y={507} form="handi" k={1.150} /></>,
    side: both((i) => i ? <Stand fill="#1f5c46" edge="#f3cf7a" /> : <Handi x={0} y={624} k={0.7} />),
    served: <g transform="translate(446 426) scale(1.300)"><Good form="handi" i={0} /></g>,
  },
  kirana: {
    room: "#d3d9b8",
    inside: <>{at([146, 166, 186, 206, 226, 246, 266, 286, 514, 534, 554, 574, 594, 614, 634, 654], (_, i) => <>{[0, 1, 2, 3].map((k) => <rect key={k} x="-8" y={240 + k * 20} width="16" height="18" fill={["#c4281c", "#2a6fb8", "#2f8a4e", "#f2c230"][(i >> 1) % 4]} stroke="#fff" strokeOpacity=".6" />)}</>)}
      {[392, 456].map((y, r) => <g key={y}><Plank y={y} fill="#7a5638" />{at([134, 162, 190, 218, 246, 272, 508, 536, 564, 592, 620, 646], (_, i) => (i + r) % 3 ? <><rect y={y - 48} width="24" height="44" rx="2" fill={["#f2c230", "#c4533a", "#3a8ac4", "#fffaf0", "#2f7d6a"][(i * 2 + r) % 5]} /><path d={`M4 ${y - 32}h16v12H4z`} fill="#fff" fillOpacity=".8" /></> : <><rect y={y - 42} width="24" height="38" rx="5" fill="#e6efee" /><rect x="3" y={y - 30} width="18" height="23" fill={["#eab63a", "#8a4a22", "#5b8f3f", "#c4281c"][(i + r) % 4]} /><rect x="2" y={y - 49} width="20" height="9" fill="#c4281c" /></>)}</g>)}</>,
    front: <><rect x="110" y="520" width="580" height="110" fill="#7a5638" /><Top fill="#b98a55" /><Show xs={[164, 262, 360, 458, 556, 640]} y={628} form="sack" k={1.450} />
      <g transform="translate(140 430)"><path d="M56 76V10M10 18h92" stroke="#59686e" strokeWidth="6" strokeLinecap="round" /><path d="M10 18l-14 34h28zM102 18L88 52h28z" fill="none" stroke="#59686e" strokeWidth="3" /><path d="M-8 52h36c-4 12-32 12-36 0zM84 52h36c-4 12-32 12-36 0z" fill="#c99a3e" /><path d="M34 76h44" stroke="#59686e" strokeWidth="9" strokeLinecap="round" /></g>
      {at([300, 340], (_, i) => <><rect x="-17" y="454" width="34" height="52" rx="6" fill="#e6efee" /><circle cy="488" r="11" fill={i ? "#f2a51d" : "#c4281c"} /><rect x="-15" y="446" width="30" height="11" rx="3" fill={i ? "#2a6fb8" : "#c4281c"} /></>)}</>,
    side: both((i) => i ? <Cans /> : <>{[[-18, 624], [20, 624], [0, 572]].map(([x, y]) => <g key={x}><path d={`M${x! - 26} ${y}c-6-30 0-44 6-52h40c6 8 12 22 6 52z`} fill="#d8c3a0" stroke="#b39a70" strokeWidth="2" /><path d={`M${x! - 12} ${y! - 26}h24`} stroke="#c4281c" strokeWidth="7" /></g>)}</>),
    served: <Bag fill="#e6d2a8" />,
  },
};

const IRANI: Shop = { // mirrors, a big clock and marble-topped tables
  room: "#d6c3a0",
  inside: <><rect x="130" y="238" width="540" height="26" fill="#6b3f28" /><rect x="138" y="284" width="152" height="112" rx="4" fill="#bcd2d6" stroke="#6b3f28" strokeWidth="9" /><path d="M160 372l54-66M196 380l58-70" stroke="#fff" strokeOpacity=".7" strokeWidth="8" strokeLinecap="round" />
    <circle cx="586" cy="336" r="50" fill="#fffaf0" stroke="#6b3f28" strokeWidth="10" /><path d="M586 304v32l24 14" fill="none" stroke="#26343a" strokeWidth="6" strokeLinecap="round" /><path d="M586 294v6M586 372v6M544 336h6M622 336h6" stroke="#26343a" strokeWidth="5" />
    <Plank y={466} fill="#6b3f28" />{at([136, 190, 244, 510, 564, 618], (_, i) => <><rect y="410" width="44" height="52" rx="8" fill="#e6efee" /><rect x="5" y="424" width="34" height="34" rx="4" fill={["#d9a24a", "#b5702c", "#ecd09a"][i % 3]} /><rect x="3" y="402" width="38" height="11" rx="3" fill="#6b3f28" /></>)}</>,
  front: <><rect x="110" y="520" width="580" height="110" fill="#6b3f28" /><path d="M130 540h120v72H130zM274 540h120v72H274zM418 540h120v72H418zM562 540h108v72H562z" fill="none" stroke="#8f5a3c" strokeWidth="6" /><Top fill="#f1efe9" />
    <g transform="translate(186 506)"><path d="M-30 0h60l-6-16h-48z" fill="#94691f" /><path d="M-36-16h72c12-34 4-62-10-74h-52c-14 12-22 40-10 74z" fill="#d8ab4c" /><path d="M-22-90h44l-8-18h-28z" fill="#c99a3e" /><path d="M36-36h18v10" fill="none" stroke="#94691f" strokeWidth="7" /><path d="M-22-74c-8 18-8 34-4 48" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="7" strokeLinecap="round" /></g>
    {at([278, 336], () => <><ellipse cy="502" rx="26" ry="5" fill="#fff" stroke="#c4cfd1" strokeWidth="2" /><path d="M-15 478h30c0 16-6 22-15 22s-15-6-15-22z" fill="#fff" stroke="#c4cfd1" strokeWidth="2" /><ellipse cy="478" rx="15" ry="4" fill="#b5764a" /><path d="M15 482c10 0 8 12-3 11" fill="none" stroke="#c4cfd1" strokeWidth="3" /></>)}</>,
  side: both((i) => i ? <><rect x="-5" y="520" width="10" height="100" fill="#3a3330" /><path d="M-26 622h52" stroke="#3a3330" strokeWidth="8" strokeLinecap="round" /><ellipse cy="518" rx="44" ry="10" fill="#f1efe9" stroke="#c4cfd1" strokeWidth="3" /><path d="M-10 498h20c0 12-4 16-10 16s-10-4-10-16z" fill="#fff" stroke="#c4cfd1" /></> : <Chair fill="#6b3f28" />),
  served: <g transform="translate(452 446)"><ellipse cx="38" cy="54" rx="40" ry="8" fill="#fff" stroke="#c4cfd1" strokeWidth="2" /><path d="M14 14h48c0 26-10 36-24 36S14 40 14 14z" fill="#fff" stroke="#c4cfd1" strokeWidth="2" /><ellipse cx="38" cy="14" rx="24" ry="6" fill="#b5764a" /><path d="M62 20c16 0 13 18-5 17" fill="none" stroke="#c4cfd1" strokeWidth="5" /></g>,
};

type Own = { look?: [counter: string, shirt: string, board: string, letter: string, en: string]; who?: Who; art?: Shop; room?: string; turn?: boolean; side?: ReactNode };
/** turn: the shelves swap sides. */
const OWN: Partial<Record<City, Partial<Record<PlaceId, Own>>>> = {
  ml: {
    mess: { look: ["#8a5a3a", "#fffaf0", "#fff6dd", "#a8391c", "#2c5f3a"], who: { skin: 1, style: "short", tache: true }, room: "#ece3cb", turn: true, side: both((i) => i ? <Stand fill="#fffaf0" edge="#a8391c" /> : <Pots />) },
    jewellery: { look: ["#8a2f1d", "#24425e", "#8a2f1d", "#ffe27a", "#ffffff"], who: { skin: 0, style: "short", tache: true, badge: true }, room: "#f0e2cf", side: both(() => <Plant tall />) },
    fish: { look: ["#4c7a92", "#c98d4a", "#ffffff", "#1f5c8a", "#c4281c"], who: { skin: 1, style: "thin", hair: "#8b8f90", tache: true }, turn: true, side: both((i) => i ? <Crates a="#2f8066" b="#f2c230" /> : <Crates a="#c4533a" b="#3a6ea5" />) },
  },
  hi: {
    kirana: { look: ["#8a6239", "#b5705a", "#f2c230", "#a8231c", "#24425e"], who: { skin: 2, style: "thin", hair: "#5b5654", glasses: true }, room: "#e6d3ae", turn: true },
    flowers: { look: ["#6b5442", "#5b88a6", "#c4501c", "#ffffff", "#ffe27a"], who: { skin: 0, style: "short", tache: true }, turn: true, side: both((i) => <Bucket fill={i ? "#c4533a" : "#3a6ea5"} blooms={i ? "#f08a1d" : "#c4283a"} />) },
    bangles: { look: ["#a01f4a", "#7d8f9a", "#a01f4a", "#ffe9a6", "#ffffff"], who: { skin: 2, style: "short", glasses: true }, room: "#f3d6dc", turn: true },
    momos: { look: ["#c4281c", "#3a4a52", "#c4281c", "#ffe9a6", "#ffffff"], who: { skin: 2, style: "cap", hair: "#26343a", apron: "#f2c230" } },
    metro: { look: ["#53616b", "#4a78a3", "#26343a", "#ffffff", "#f2c230"], who: { skin: 2, style: "turban", hair: "#c4281c", beard: true, badge: true } },
    books: { look: ["#8a6239", "#7d8f9a", "#f4ecd8", "#8a2f1d", "#24425e"], who: { skin: 0, style: "thin", hair: "#c9ccca", glasses: true } },
    tea: { look: ["#6d5a52", "#b98a43", "#1f5c8a", "#ffe27a", "#ffffff"], who: { skin: 0, style: "short", hair: "#3a2a24", tache: true }, side: both((i) => i ? <Cans /> : <Cylinder />) },
    milk: { look: ["#2a5fa5", "#6f8fa8", "#1f56a0", "#ffffff", "#ffe27a"], who: { skin: 2, style: "short", tache: true }, room: "#dcebf4", turn: true, side: both((i) => i ? <Crates a="#2a6fb8" b="#f2c230" /> : <Plant />) },
    medical: { look: ["#d9e6e6", "#6fa8b8", "#1f7a4d", "#ffffff", "#ffffff"], who: { skin: 2, style: "short", glasses: true, badge: true }, room: "#dcebe6", side: both(() => <Plant tall />) },
    bank: { look: ["#53616b", "#e6dfd0", "#7a1f2c", "#ffffff", "#f3cf7a"], who: { skin: 0, style: "thin", hair: "#5b5654", tache: true, badge: true }, room: "#ece4d6", side: both((i) => i ? <Plant tall /> : <Stand fill="#ffffff" edge="#7a1f2c" />) },
    clothes: { look: ["#8a4a6b", "#4f8a86", "#5a2d6e", "#ffd97a", "#ffffff"], who: { skin: 0, style: "short", beard: true }, room: "#f2dfe6", turn: true },
    juice: { look: ["#d9772c", "#2f7d6a", "#e8731c", "#ffffff", "#fff3b0"], who: { skin: 1, style: "short", tache: true, apron: "#fffaf0" }, room: "#f7dfb4", turn: true, side: both((i) => i ? <Crates a="#e58a2c" b="#8fae4d" /> : <Stand fill="#fff3cf" edge="#e8731c" />) },
    auto: { who: { skin: 0, style: "short", hair: "#5b5654", tache: true } },
  },
  ta: {
    milk: { look: ["#1f7fae", "#c98d4a", "#ffffff", "#1f5fa0", "#c4281c"], who: { skin: 1, style: "thin", hair: "#8b8f90", mark: true }, room: "#e3f0f4", turn: true, side: both((i) => i ? <Crates a="#1f7fae" b="#e9eef0" /> : <Crates a="#c4533a" b="#1f7fae" />) },
    biryani: { look: ["#7a1f1a", "#e9e4d8", "#7a1f1a", "#ffd23f", "#ffffff"], who: { skin: 0, style: "topi", hair: "#26343a", beard: true, apron: "#7a1f1a" }, room: "#f0cfae", turn: true },
    kirana: { look: ["#6b5442", "#6a8fb0", "#f2e2a8", "#1f5f8a", "#a8231c"], who: { skin: 1, style: "short", mark: true, tache: true }, room: "#dfe3c0", side: both((i) => i ? <Pots /> : <Cans />) },
    tea: { look: ["#3f7d92", "#d9d2bf", "#1f6b52", "#ffe27a", "#ffffff"], who: { skin: 0, style: "short", tache: true } },
    mess: { look: ["#c9b08a", "#fffaf0", "#2f7d4a", "#fff6dd", "#ffe27a"], who: { skin: 0, style: "short", mark: true } },
    flowers: { look: ["#7a5a3a", "#c9a24a", "#fff1d6", "#b01e58", "#2c6b46"], who: { skin: 1, style: "thin", hair: "#c9ccca", tache: true, mark: true } },
    fish: { look: ["#5f8fa8", "#4f6f8a", "#1f56a0", "#ffffff", "#ffe27a"], who: { skin: 1, style: "curly", tache: true } },
    sundal: { look: ["#2a8aa0", "#d9583b", "#ffd23f", "#1f6b8a", "#8a2f1d"], who: { skin: 1, style: "cap", hair: "#2a6fb8" } },
    fruit: { look: ["#6f8a4a", "#b5623a", "#f7e2a0", "#a8391c", "#20292c"], who: { skin: 0, style: "curly", beard: true } },
    vegetable: { look: ["#5c7f4a", "#5b88a6", "#2c6b46", "#ffffff", "#ffe27a"], who: { skin: 1, style: "short", tache: true } },
    jewellery: { look: ["#1f4a5c", "#c9a86a", "#0f4a4a", "#f3cf7a", "#ffffff"], who: { skin: 2, style: "short", tache: true, badge: true }, room: "#dbe6e2", turn: true, side: both((i) => i ? <Pots /> : <Plant tall />) },
    clothes: { look: ["#a8323a", "#6a8fb0", "#a8232c", "#ffe27a", "#ffffff"], who: { skin: 0, style: "short", glasses: true, tache: true }, room: "#f3e2b8" },
    medical: { look: ["#e4eaea", "#dfe9ee", "#1f56a0", "#ffffff", "#ffffff"], who: { skin: 1, style: "curly", glasses: true, badge: true }, room: "#e3ecf4", side: both((i) => i ? <Stand fill="#ffffff" edge="#1f56a0" /> : <Plant />) },
    bank: { look: ["#53616b", "#8fb0cc", "#1f5f8a", "#ffffff", "#ffe27a"], who: { skin: 2, style: "short", tache: true, glasses: true, badge: true }, room: "#dfeae6", side: both(() => <Plant tall />) },
    bus: { who: { skin: 1, style: "curly", tache: true, badge: true }, look: ["#53616b", "#b59a63", "#ffffff", "#b01e58", "#20292c"] },
    auto: { who: { skin: 2, style: "short", tache: true } },
  },
  te: {
    sweets: { look: ["#a8391c", "#fffaf0", "#a8391c", "#ffe9a6", "#ffffff"], who: { skin: 0, style: "curly", tache: true }, room: "#f7dcc0", turn: true, side: both((i) => i ? <Plant /> : <Stand fill="#fffaf0" edge="#a8391c" />) },
    clothes: { look: ["#6b1f5a", "#c9bfa8", "#6b1f5a", "#ffd97a", "#ffffff"], who: { skin: 1, style: "short", glasses: true, badge: true }, room: "#e6daf0", side: both(() => <Plant tall />) },
    milk: { look: ["#2f8a4e", "#5b88a6", "#2f7d4a", "#ffffff", "#ffe27a"], who: { skin: 0, style: "cap", hair: "#2f8a4e" }, room: "#e6f2e4", side: both((i) => i ? <Crates a="#2f8a4e" b="#e9eef0" /> : <Plant />) },
    flowers: { look: ["#8a5a3a", "#b98a43", "#ffe9a6", "#2f7d4a", "#a01f4a"], who: { skin: 1, style: "short", beard: true }, side: both((i) => <Bucket fill={i ? "#8a3f7d" : "#2f8a4e"} blooms={i ? "#fffef6" : "#f2c230"} />) },
    thindi: { look: ["#aab6ba", "#dfe6ea", "#e8a51c", "#7a1f1a", "#20292c"], who: { skin: 1, style: "short", tache: true, apron: "#fffaf0" }, room: "#f7ebc6", turn: true, side: both((i) => i ? <Stand fill="#fff3cf" edge="#7a1f1a" /> : <Pots />) },
    bakery: { look: ["#5a3a6b", "#e9e4d8", "#5a2d6e", "#ffe9a6", "#ffffff"], who: { skin: 2, style: "short", beard: true, apron: "#5a2d6e" }, room: "#e6d6ec", turn: true, side: both((i) => i ? <Chair fill="#5a2d6e" /> : <Stand fill="#fffaf0" edge="#5a2d6e" />) },
    bangles: { look: ["#8a3f7d", "#e9e4d8", "#f7d3e0", "#a01f6a", "#5a2d6e"], who: { skin: 2, style: "thin", hair: "#8b8f90", beard: true } },
    jewellery: { look: ["#24425e", "#26343a", "#fbf7ee", "#24425e", "#a8781c"], who: { skin: 2, style: "thin", hair: "#5b5654", tache: true, badge: true }, room: "#dfe7f2", side: both(() => <Plant tall />) },
    tea: { look: ["#6b3f28", "#f4f1e8", "#6b1f1a", "#ffd97a", "#ffffff"], who: { skin: 2, style: "topi", hair: "#8b8f90", beard: true, glasses: true }, art: IRANI },
    biryani: { look: ["#1f5c46", "#fffaf0", "#0f5c3f", "#ffd97a", "#ffffff"], who: { skin: 0, style: "curly", tache: true, apron: "#0f5c3f" } },
    kirana: { look: ["#7a5638", "#c98d4a", "#ffffff", "#c4281c", "#1f56a0"], who: { skin: 1, style: "thin", hair: "#8b8f90", tache: true, glasses: true } },
    curry: { look: ["#c4501c", "#7d8f6a", "#c4281c", "#ffffff", "#ffe27a"], who: { skin: 0, style: "short", apron: "#c4501c" } },
    medical: { look: ["#e4eaea", "#eef2f3", "#e9f5ee", "#157347", "#c4281c"], who: { skin: 0, style: "short", tache: true, badge: true }, room: "#f0ede0", turn: true, side: both((i) => i ? <Cans /> : <Stand fill="#ffffff" edge="#157347" />) },
    juice: { look: ["#a8324a", "#f2c230", "#a8233f", "#ffffff", "#ffe27a"], who: { skin: 1, style: "cap", hair: "#2f7d4a" }, room: "#f3cfc6", side: both((i) => i ? <Chair fill="#2f7d4a" /> : <Crates a="#c4533a" b="#e58a2c" />) },
    auto: { who: { skin: 2, style: "curly", tache: true } },
    petrol: { who: { skin: 1, style: "cap", hair: "#c4281c", badge: true, tache: true }, look: ["#53616b", "#2a5fa5", "#1f56a0", "#ffffff", "#ffb02e"] },
  },
};

/** What a shop looks like in one city, if anything there differs from the drawings the cities share. */
export const ownOf = (city: City, place: PlaceId): Own => OWN[city]?.[place] ?? {};
export function shopIn(city: City, place: PlaceId): Shop | undefined {
  const { art, room, side, turn } = ownOf(city, place), base = art ?? NEW[place] ?? SHOPS[place];
  if (!base) return side ? { side } : undefined;
  return { ...base, room: room ?? base.room, side: side ?? base.side, inside: turn ? <g transform="translate(800 0) scale(-1 1)">{base.inside}</g> : base.inside };
}
