import type { ReactNode } from "react";
import type { PlaceId } from "../content/places.ts";
import { Bananas, Good } from "./Goods";
// What makes each shop itself: inside (behind the person), front (counter or display), side (on the pavement), served (what you walk away with).
// The person stands between x 304 and 496, so everything inside keeps to the left and right of that.
export type Shop = { room?: string; inside?: ReactNode; front?: ReactNode; side?: ReactNode; served?: ReactNode; awning?: [string, string] };

const shine = { fill: "none", stroke: "#fff", strokeOpacity: 0.45, strokeWidth: 4, strokeLinecap: "round" } as const;
export const at = (xs: number[], draw: (x: number, i: number) => ReactNode) => xs.map((x, i) => <g key={x} transform={`translate(${x} 0)`}>{draw(x, i)}</g>);
export const Plank = ({ y, fill = "#6b5442" }: { y: number; fill?: string }) => <path d={`M130 ${y}h166M504 ${y}h166`} stroke={fill} strokeWidth="8" />;
export const Top = ({ fill = "#cfd7d9" }: { fill?: string }) => <><rect x="96" y="506" width="608" height="18" rx="3" fill={fill} /><rect x="96" y="506" width="608" height="5" rx="2" fill="#fff" opacity=".6" /></>;
export const Glass = ({ base, children }: { base: string; children: ReactNode }) => (
  <>
    <rect x="110" y="520" width="580" height="110" fill={base} /><rect x="122" y="526" width="556" height="76" fill="#fff7e4" /><path d="M122 596h556" stroke="#c9b48f" strokeWidth="6" />
    {children}
    <path d="M150 534l-14 40M420 534l-16 46" {...shine} strokeOpacity=".9" /><path d="M308 526v76M492 526v76" stroke="#aab6ba" strokeWidth="4" /><Top />
  </>
);
export const Pile = ({ x, y, r, fill, rows = 3 }: { x: number; y: number; r: number; fill: string; rows?: number }) => (
  <g fill={fill} stroke="#000" strokeOpacity=".13" strokeWidth="2">
    {Array.from({ length: rows }, (_, k) => Array.from({ length: rows + 2 - k }, (_, n) => <circle key={`${k}${n}`} cx={x + (n - (rows + 1 - k) / 2) * r * 1.8} cy={y - k * r * 1.45} r={r} />))}
  </g>
);
const Hung = ({ xs, y }: { xs: number[]; y: number }) => at(xs, () => <g transform={`translate(0 ${y})`}><path d={`M0 ${238 - y}V-6`} stroke="#5a4a40" strokeWidth="3" /><g transform="scale(.88)"><Bananas /></g></g>);
export const Bag = ({ fill }: { fill: string }) => <g transform="translate(464 432)"><path d="M14 14c0-20 28-20 28 0" fill="none" stroke="#59686e" strokeWidth="4" /><path d="M0 14h56l-4 62H4z" fill={fill} /><path d="M16 24l2 42M40 24l-2 42" stroke="#000" strokeOpacity=".12" strokeWidth="3" /></g>;
const Rolls = ["#a8323a", "#4f7ea3", "#d19a3a", "#5d8a6a", "#8a5b86", "#efe9da"];

const Mannequin = ({ x, children }: { x: number; children: ReactNode }) => <g transform={`translate(${x} 0)`}><path d="M0 560v62M-20 624h40" stroke="#6d7a7d" strokeWidth="6" strokeLinecap="round" /><ellipse cx="0" cy="318" rx="15" ry="20" fill="#d9c7b0" /><path d="M-6 334h12v18H-6z" fill="#cdb99f" />{children}</g>;

export const SHOPS: Partial<Record<PlaceId, Shop>> = {
  bakery: {
    room: "#ead2a8",
    inside: <>
      <Plank y={330} /><Plank y={420} />
      {at([140, 192, 244, 512, 564, 616], (_, i) => <><path d="M0 326v-30c0-18 46-18 46 0v30z" fill={i % 2 ? "#b9763c" : "#cf9150"} /><path d="M10 296l6 12M22 292l6 12" stroke="#fbe3bb" strokeWidth="4" strokeLinecap="round" /></>)}
      {at([140, 218, 512, 590], (_, i) => <><rect y="368" width="68" height="48" rx="3" fill={i % 2 ? "#f6dfe1" : "#fffaf0"} stroke="#c9b48f" strokeWidth="2" /><path d="M34 368v48M0 392h68" stroke="#c4281c" strokeWidth="4" /></>)}
    </>,
    front: <Glass base="#8c5a3c">
      {at([160, 232], (_, i) => <><rect x="-26" y="556" width="52" height="34" rx="5" fill={i ? "#5b3425" : "#f7d7dc"} /><path d="M-26 562c8 12 14 12 17 0 5 12 12 12 17 0 5 12 13 12 18 0v-6h-52z" fill="#fffaf0" /><circle cy="550" r="6" fill="#c4281c" /></>)}
      {at([330, 372, 414, 456], () => <><path d="M-19 592l19-34 19 34z" fill="#d9953f" /><path d="M-10 586l10-18M2 586l6-12" stroke="#a8662a" strokeWidth="3" /></>)}
      {at([524, 568, 612, 652], () => <><path d="M-19 592c0-34 38-34 38 0z" fill="#c07a3a" /><path d="M-9 576c4-8 12-9 17-4" {...shine} /></>)}
    </Glass>,
    side: at([54], () => <><rect x="-40" y="280" width="80" height="112" rx="4" fill="#fffaf0" stroke="#8c5a3c" strokeWidth="4" /><path d="M-24 356h48v18h-48zM-17 336h34v20h-34z" fill="#f0b9c0" /><path d="M0 318v18" stroke="#c4281c" strokeWidth="5" /></>),
    served: <g transform="translate(456 446)"><rect y="10" width="80" height="54" rx="3" fill="#fffaf0" stroke="#c9b48f" strokeWidth="2" /><path d="M40 10v54M0 34h80" stroke="#c4281c" strokeWidth="4" /></g>,
  },
  juice: {
    room: "#cfe3c4",
    inside: <>
      <path d="M130 290h540M130 342h540M130 394h540M130 446h540M184 238v272M238 238v272M562 238v272M616 238v272" stroke="#fff" strokeOpacity=".55" strokeWidth="3" />
      <Plank y={410} fill="#f4f8f8" />
      <Pile x={176} y={390} r={15} fill="#e58a2c" rows={2} /><Pile x={262} y={390} r={14} fill="#c94a3c" rows={1} /><Pile x={556} y={390} r={14} fill="#a9bd4a" rows={2} /><Pile x={640} y={388} r={15} fill="#e2b33a" rows={1} />
      <Hung xs={[168, 250, 550, 632]} y={286} />
    </>,
    front: <>
      <rect x="110" y="520" width="580" height="110" fill="#4f8a5b" /><Top />
      {at([176, 288, 400, 512, 624], (_, i) => { const c = ["#e2473c", "#f0a030", "#dfe07a"][i % 3]!; return <><circle cy="577" r="36" fill={i % 3 ? "#fff3c9" : "#2f6b3f"} /><circle cy="577" r="29" fill={c} />{i % 3 ? <path d="M0 550v54M-24 563l48 28M-24 591l48-28" stroke="#fff3c9" strokeWidth="4" /> : <path d="M-10 566v7M8 562v7M-2 584v7M14 580v7" stroke="#3a1f1a" strokeWidth="5" strokeLinecap="round" />}</>; })}
      {at([172, 246], (_, i) => <><path d="M-24 430h48l-7 50h-34z" fill={i ? "#f0a93a" : "#e2574b"} /><path d="M-26 412h52l-2 18h-48z" fill="#eef4f3" /><rect x="-20" y="402" width="40" height="11" rx="3" fill="#2a3033" /><path d="M24 424c18 0 18 34 0 34" fill="none" stroke="#eef4f3" strokeWidth="6" /><path d="M-22 480h44l6 28h-56z" fill="#3a4549" /><circle cy="495" r="6" fill="#e9b949" /></>)}
    </>,
    side: at([52, 748], () => <><path d="M-42 584h84l-6 40h-72z" fill="#b98a55" /><g fill="#3d7a47" stroke="#28552f" strokeWidth="3"><ellipse cx="-20" cy="572" rx="24" ry="20" /><ellipse cx="21" cy="572" rx="24" ry="20" /><ellipse cy="542" rx="25" ry="20" /></g><path d="M-10 526c-5 10-5 22 0 32M10 526c5 10 5 22 0 32" fill="none" stroke="#7fae68" strokeWidth="4" /></>),
    served: <g transform="translate(476 424)"><path d="M34 22L42-6" stroke="#c4281c" strokeWidth="5" strokeLinecap="round" /><path d="M0 8h52l-7 76H7z" fill="#eef4f3" /><path d="M2 24h48l-5 56H7z" fill="#e2473c" /><path d="M13 32l3 40" {...shine} /></g>,
  },
  shawarma: {
    room: "#4a3b35",
    inside: <>
      <rect x="142" y="262" width="150" height="240" rx="6" fill="#8d9a9e" /><rect x="154" y="276" width="126" height="206" fill="#2b2220" />
      <path d="M164 290v176M176 290v176M258 290v176M270 290v176" stroke="#f0632c" strokeWidth="6" strokeLinecap="round" /><path d="M217 270v214" stroke="#d5dcde" strokeWidth="6" />
      <path d="M186 300c18-10 44-10 62 0l-12 158c-10 8-28 8-38 0z" fill="#b5652f" /><path d="M188 322h58M190 346h54M192 370h50M194 394h46M196 418h42M198 440h38" stroke="#7d3d1c" strokeWidth="6" strokeLinecap="round" /><path d="M200 310l6 130" {...shine} strokeOpacity=".25" />
      <rect x="512" y="270" width="146" height="96" rx="4" fill="#20292c" stroke="#f3a33a" strokeWidth="4" />{[292, 316, 340].map((y) => <path key={y} d={`M528 ${y}h70M622 ${y}h20`} stroke="#fff3d6" strokeWidth="6" strokeLinecap="round" />)}
      <path d="M512 440h148" stroke="#8d9a9e" strokeWidth="6" />{at([534, 572, 610, 646], () => <><path d="M0 440v12" stroke="#d5dcde" strokeWidth="4" /><path d="M-13 454c0-10 26-10 26 0 2 18-6 30-13 34-7-4-15-16-13-34z" fill="#a8502a" /></>)}
    </>,
    front: <>
      <rect x="110" y="520" width="580" height="110" fill="#aab6ba" /><rect x="110" y="536" width="580" height="30" fill="#7a3a2e" /><path d="M130 582v40M255 582v40M400 582v40M545 582v40M670 582v40" stroke="#87959a" strokeWidth="4" /><Top fill="#e3e9ea" />
      {at([150, 184], (_, i) => <><path d="M-12 460h24v46h-24zM-5 444h10v16H-5z" fill={i ? "#f7efd8" : "#c4281c"} /></>)}
      <rect x="216" y="494" width="86" height="12" rx="4" fill="#b98a55" /><path d="M224 494c8-14 60-14 70 0z" fill="#ead2a8" />
    </>,
    side: at([748], () => <><path d="M-34 480h68v140h-68z" fill="#c4281c" /><path d="M-22 498h44v14h-44z" fill="#fff3d6" /><circle cy="560" r="20" fill="#f3a33a" /><path d="M-8 560h16" stroke="#7a3a2e" strokeWidth="5" /></>),
    served: <g transform="translate(470 440) rotate(8)"><path d="M8 0c0-14 36-14 36 0v30H8z" fill="#ead2a8" /><path d="M14 2c4-10 20-10 24 0" stroke="#5d8a45" strokeWidth="6" fill="none" /><path d="M2 22h48l-10 46H12z" fill="#fff" stroke="#c9d2d4" strokeWidth="2" /><path d="M6 40h40" stroke="#c4281c" strokeWidth="6" /></g>,
  },
  fruit: {
    room: "#8d9a63",
    awning: ["#d9583b", "#fff5de"],
    inside: <><Hung xs={[168, 250, 550, 632]} y={320} /><Plank y={436} /><Pile x={176} y={418} r={14} fill="#8fae4d" rows={1} /><Pile x={256} y={418} r={14} fill="#c4412f" rows={1} /><Pile x={552} y={418} r={14} fill="#c4412f" rows={1} /><Pile x={632} y={418} r={14} fill="#e58a2c" rows={1} /></>,
    front: <>
      <path d="M84 626l22-116h588l22 116z" fill="#8a6239" />
      <Pile x={176} y={524} r={15} fill="#eeb12f" rows={2} /><Pile x={626} y={524} r={15} fill="#d2452f" rows={2} />
      {at([282, 318], () => <><path d="M0 476l-14-24 12 12 2-20 4 20 12-12-12 24z" fill="#3f7d4e" /><rect x="-15" y="474" width="30" height="50" rx="14" fill="#c98a2e" /><path d="M-13 486l26 18M-13 504l22 15M13 486l-26 18M13 504l-22 15" stroke="#8a5a1c" strokeWidth="2.500" /></>)}
      <path d="M100 532h600" stroke="#6f4b28" strokeWidth="10" />
      {at([150, 316, 484, 650], (_, i) => i === 1
        ? <>{[-42, 0, 42].map((x) => <g key={x} fill="#6b3f73" stroke="#4d2a55" strokeWidth="1.500">{[[0, 0], [-13, -2], [13, -2], [-6, 12], [7, 12], [0, 24], [-7, -13], [7, -13]].map(([a, b], k) => <circle key={k} cx={x + a!} cy={574 + b!} r="8" />)}</g>)}</>
        : i === 2 ? <>{[-40, 0, 40].map((x) => <path key={x} d={`M${x} 548c20 0 22 48 0 50-22-2-20-50 0-50z`} fill="#e0852e" stroke="#7f9c40" strokeWidth="5" />)}</>
        : <Pile x={0} y={594} r={16} fill={i ? "#9dbb52" : "#e39a35"} rows={2} />)}
      <path d="M88 604h624l5 24H83z" fill="#a87a48" /><path d="M232 536v90M400 536v90M568 536v90" stroke="#6f4b28" strokeWidth="8" />
    </>,
    side: at([36, 764], () => <><path d="M-30 560h60v64h-60z" fill="#3a6ea5" /><path d="M-30 580h60M-30 600h60" stroke="#28517c" strokeWidth="4" /><Pile x={0} y={552} r={12} fill="#8fae4d" rows={1} /></>),
    served: <Bag fill="#f0e3c4" />,
  },
  vegetable: {
    room: "#6f7f5e",
    awning: ["#2f6f9c", "#3f86b5"],
    inside: <>
      <Plank y={350} /><Plank y={440} />
      {at([150, 196, 242, 520, 566, 612], (_, i) => <><path d="M18 344c-26-18-22-44-10-54 4 8 6 10 10 2 4 8 8 6 12-2 12 12 14 38-12 54z" fill={i % 2 ? "#4c8a45" : "#6aa552"} /><path d="M18 344v-28" stroke="#dbe8c0" strokeWidth="4" /></>)}
      {at([140, 218, 512, 590], (_, i) => <><Pile x={34} y={404} r={11} fill={["#b8506a", "#c79a62", "#d2452f", "#6b3f73"][i]!} rows={1} /><rect y="406" width="68" height="32" rx="3" fill="#3a6ea5" /><path d="M6 418h56" stroke="#28517c" strokeWidth="4" /></>)}
    </>,
    front: <>
      <rect x="110" y="520" width="580" height="110" fill="#7b8a6a" /><Top fill="#b98a55" />
      {at([170, 285, 515, 630], (_, i) => <>
        {i === 0 ? <Pile x={0} y={566} r={14} fill="#d2452f" rows={2} /> : i === 1 ? <g stroke="#5b8f3f" strokeWidth="11" strokeLinecap="round">{[-36, -20, -4, 12, 28, 40].map((x, k) => <path key={x} d={`M${x} 568l${k % 2 ? 6 : -4}-26`} />)}</g> : i === 2 ? <Pile x={0} y={566} r={14} fill="#a8506a" rows={2} /> : <Pile x={0} y={566} r={14} fill="#c79a62" rows={2} />}
        <path d="M-56 568h112l-12 58h-88z" fill="#c39a63" /><path d="M-52 586h104M-48 604h96M-24 570l5 54M24 570l-5 54" stroke="#8a6239" strokeWidth="4" />
      </>)}
      <path d="M356 630v-64c0-12 88-12 88 0v64z" fill="#d8c3a0" /><path d="M362 566c12-14 64-14 76 0z" fill="#4c8a45" /><path d="M372 588h56" stroke="#b39a70" strokeWidth="4" />
      <g transform="translate(180 430)"><rect y="42" width="96" height="34" rx="5" fill="#dfe6e7" /><rect x="30" y="50" width="38" height="16" rx="2" fill="#26343a" /><path d="M48 42V28" stroke="#7b858a" strokeWidth="6" /><path d="M-6 16h108l-12 12H6z" fill="#aab6ba" /></g>
    </>,
    side: at([50, 752], () => <><g stroke="#5d8a45" strokeWidth="6" strokeLinecap="round"><path d="M-18 590l-10-120M-8 590l-3-130M4 590l4-128M14 590l12-118" /></g><path d="M-32 566h64l-6 60h-52z" fill="#d8c3a0" /><path d="M-26 580h52" stroke="#b39a70" strokeWidth="4" /></>),
    served: <Bag fill="#9dbb7a" />,
  },
  bank: {
    room: "#e3ebee",
    inside: <>
      <rect x="130" y="238" width="540" height="58" fill="#c5d3d9" />
      <circle cx="176" cy="342" r="32" fill="#fff" stroke="#1f4e79" strokeWidth="6" /><path d="M176 322v20l14 9" fill="none" stroke="#26343a" strokeWidth="5" strokeLinecap="round" />
      <rect x="226" y="318" width="70" height="48" rx="4" fill="#20292c" /><text x="261" y="353" textAnchor="middle" fontSize="32" fontWeight="700" fill="#ff5c45">24</text>
      <rect x="520" y="306" width="60" height="84" rx="2" fill="#fff" stroke="#9fb2ba" strokeWidth="3" /><path d="M532 326h36M532 342h36M532 358h24" stroke="#1f4e79" strokeWidth="5" />
      <rect x="596" y="306" width="60" height="84" rx="2" fill="#f3cf7a" stroke="#9fb2ba" strokeWidth="3" /><path d="M612 370v-22M626 370v-36M640 370v-48" stroke="#1f4e79" strokeWidth="8" />
      <path d="M130 404h166M504 404h166" stroke="#9fb2ba" strokeWidth="4" />
    </>,
    front: <>
      <g transform="translate(166 420)"><rect width="112" height="70" rx="5" fill="#2a3033" /><rect x="7" y="7" width="98" height="54" fill="#6fa3bf" /><path d="M56 70v16M34 88h44" stroke="#2a3033" strokeWidth="8" /></g>
      <rect x="296" y="300" width="208" height="206" fill="#d9f0f7" opacity=".1" /><path d="M296 300h208M296 300v206M504 300v206" stroke="#8fa5ae" strokeWidth="6" fill="none" /><path d="M322 330l-10 46M486 420l-10 46" {...shine} strokeOpacity=".8" /><path d="M362 506v-14h76v14" fill="#53616b" />
      <rect x="110" y="520" width="580" height="110" fill="#b88a5c" /><rect x="110" y="548" width="580" height="22" fill="#1f4e79" /><path d="M303 524v106M497 524v106" stroke="#8a6239" strokeWidth="4" /><Top fill="#e9eded" />
      <path d="M538 506l26-34" stroke="#1f4e79" strokeWidth="6" strokeLinecap="round" /><path d="M538 506c20 10 44 0 60-2" fill="none" stroke="#7b858a" strokeWidth="3" />
      <rect x="596" y="470" width="64" height="36" rx="3" fill="#fff" stroke="#b9c4c7" strokeWidth="2" /><path d="M606 482h44M606 493h30" stroke="#9fb2ba" strokeWidth="4" />
    </>,
    side: at([54, 746], () => <><rect x="-34" y="250" width="68" height="374" fill="#d6d2c4" /><path d="M-16 268v338M0 268v338M16 268v338" stroke="#bbb6a5" strokeWidth="5" /><rect x="-42" y="240" width="84" height="18" fill="#c4bfae" /><rect x="-42" y="606" width="84" height="18" fill="#c4bfae" /></>),
    served: <g transform="translate(430 474)"><path d="M0 0h84l8 32H-8z" fill="#1f4e79" /><path d="M20 10h44M18 20h30" stroke="#f3cf7a" strokeWidth="4" /></g>,
  },
  medical: {
    room: "#f2f6f5",
    inside: <>
      {[298, 344, 390, 436, 482].map((y, r) => <g key={y}><Plank y={y} fill="#c4cfd1" />{at([136, 162, 188, 214, 240, 266, 510, 536, 562, 588, 614, 640], (_, i) => { const h = 22 + ((i * 7 + r * 5) % 13); return <><rect y={y - 4 - h} width="22" height={h} fill={["#fff", "#cfe3ee", "#f6d9d4", "#d8ead6", "#fbeec4"][(i + r * 2) % 5]} stroke="#b9c4c7" /><path d={`M4 ${y - h + 6}h14`} stroke={["#c4281c", "#1f7a4d", "#2d6f95"][(i + r) % 3]} strokeWidth="5" /></>; })}</g>)}
    </>,
    front: <Glass base="#e4eaea">
      {at([150, 188, 226, 264], (_, i) => <><rect x="-15" y={550 + (i % 2) * 8} width="30" height={42 - (i % 2) * 8} rx="2" fill="#fff" stroke="#b9c4c7" /><path d="M0 566v14M-7 573h14" stroke="#1f7a4d" strokeWidth="4" /></>)}
      {at([334, 366, 398, 430, 462], (_, i) => <><rect x="-10" y="560" width="20" height="32" rx="4" fill={i % 2 ? "#8a4b2a" : "#d08a2e"} /><rect x="-7" y="550" width="14" height="11" fill="#fff" stroke="#b9c4c7" /></>)}
      {at([526, 574, 622, 656], (_, i) => <><circle cy="576" r="15" fill={i % 2 ? "#f6efe2" : "#fff"} stroke="#c4cfd1" strokeWidth="3" /><circle cy="576" r="5" fill="#dfe6e7" /></>)}
    </Glass>,
    side: at([52, 748], () => <><rect x="-36" y="292" width="72" height="72" rx="8" fill="#fff" stroke="#1f7a4d" strokeWidth="5" /><path d="M0 306v44M-22 328h44" stroke="#1f7a4d" strokeWidth="15" /></>),
    served: <g transform="translate(470 442)"><path d="M0 0h56v66H0z" fill="#fdfdfa" stroke="#c4cfd1" strokeWidth="2" /><path d="M28 12v22M17 23h22" stroke="#1f7a4d" strokeWidth="7" /><path d="M10 46h36M10 56h24" stroke="#b9c4c7" strokeWidth="4" /></g>,
  },
  clothes: {
    room: "#efe3cc",
    inside: <>
      {[318, 384, 450].map((y, r) => <g key={y}><path d={`M130 ${y}h166`} stroke="#a57c50" strokeWidth="8" />{at([140, 192, 244], (_, i) => <>{[0, 1, 2].map((k) => <rect key={k} y={y - 18 - k * 14} width="44" height="12" rx="4" fill={Rolls[(i + r + k) % 6]} />)}</>)}</g>)}
      <path d="M506 270h164" stroke="#6d7a7d" strokeWidth="6" />
      {at([512, 550, 588, 626], (_, i) => <><path d={`M0 272h32l4 196H-4z`} fill={["#a8323a", "#2f7d6a", "#d19a3a", "#7a3f7d"][i]} /><path d="M-3 440h38M-4 456h40" stroke="#f3cf7a" strokeWidth="5" /><path d="M11 278v156M22 278v156" stroke="#000" strokeOpacity=".12" strokeWidth="3" /></>)}
    </>,
    front: <>
      <rect x="110" y="520" width="580" height="110" fill="#a57c50" /><path d="M255 524v106M400 524v106M545 524v106" stroke="#7d5a35" strokeWidth="4" /><Top fill="#d8b98c" />
      <path d="M150 506c0-16 14-22 30-22h110v22z" fill="#4f7ea3" /><circle cx="164" cy="494" r="12" fill="#fffaf0" stroke="#4f7ea3" strokeWidth="6" /><path d="M200 506h84v84c-14 8-28-8-42 0s-28-8-42 0z" fill="#4f7ea3" /><path d="M200 572c14-8 28 8 42 0s28 8 42 0" fill="none" stroke="#f3cf7a" strokeWidth="5" />
    </>,
    side: <>
      <Mannequin x={52}><path d="M-30 358c14-10 46-10 60 0l12 60-16 6-4-24v62h-44v-62l-4 24-16-6z" fill="#e9eef0" /><path d="M0 354v104" stroke="#b9c4c7" strokeWidth="3" /><path d="M-24 462h48l5 118h-58z" fill="#fffaf0" stroke="#d8ccb4" /><path d="M20 462l5 118" stroke="#c79a2c" strokeWidth="6" /></Mannequin>
      <Mannequin x={748}><path d="M-24 358c12-8 36-8 48 0l5 62-12 40 18 128h-70l18-128-12-40z" fill="#a8323a" /><path d="M-22 360l44 100 10 60" fill="none" stroke="#f3cf7a" strokeWidth="9" /><path d="M-35 580h70" stroke="#f3cf7a" strokeWidth="8" /></Mannequin>
    </>,
    served: <Bag fill="#c9584a" />,
  },
  fancy: {
    room: "#f4d9dd",
    inside: <>
      {[296, 346, 396, 446].map((y, r) => <g key={y}><path d={`M140 ${y}h150`} stroke="#b08a5a" strokeWidth="7" strokeLinecap="round" />{at([152, 170, 188, 206, 224, 242, 260, 278], (_, i) => <ellipse cy={y} rx="6" ry="20" fill="none" stroke={["#c4281c", "#c79a2c", "#2f7d6a", "#8a3f7d"][(r + (i >> 2)) % 4]} strokeWidth="5" />)}</g>)}
      {at([512, 552, 592, 632], (_, i) => <>{[276, 352, 428].map((y, r) => <g key={y}><rect y={y} width="32" height="60" rx="3" fill="#fffaf0" stroke="#d9b7bd" /><g fill="none" stroke={["#c79a2c", "#8a3f7d", "#2f7d6a"][(i + r) % 3]} strokeWidth="4"><circle cx="10" cy={y + 26} r="5" /><circle cx="22" cy={y + 26} r="5" /><path d={`M10 ${y + 32}v12M22 ${y + 32}v12`} /></g></g>)}</>)}
    </>,
    front: <Glass base="#8a4a6b">
      {at([168, 252], (_, i) => <><circle cy="562" r="21" fill="#cfe3ee" stroke={i ? "#c79a2c" : "#b0305c"} strokeWidth="6" /><path d="M0 584v10" stroke={i ? "#c79a2c" : "#b0305c"} strokeWidth="8" /><path d="M-9 556l8-8" {...shine} strokeOpacity=".9" /></>)}
      {at([342, 400, 458], (_, i) => <g stroke={["#2f7d6a", "#d2452f", "#2d6f95"][i]} strokeLinecap="round"><path d="M-20 554h40" strokeWidth="11" /><path d="M-18 560v24M-9 560v24M0 560v24M9 560v24M18 560v24" strokeWidth="4" /></g>)}
      {at([544, 624], (_, i) => <path d="M-28 544c0 58 56 58 56 0" fill="none" stroke={i ? "#8a3f7d" : "#c4281c"} strokeWidth="9" strokeDasharray="0 11" strokeLinecap="round" />)}
    </Glass>,
    side: at([54, 746], () => <><path d="M0 250v30" stroke="#59686e" strokeWidth="4" />{[[-15, 300, "#d2452f"], [15, 304, "#e9b949"], [-14, 334, "#2d6f95"], [16, 338, "#4c8a45"], [0, 368, "#b0305c"]].map(([x, y, c]) => <g key={y}><circle cx={x} cy={y} r="19" fill={c as string} /><path d={`M${(x as number) - 8} ${(y as number) - 8}l5-4`} {...shine} /></g>)}</>),
    served: <g transform="translate(468 444)"><rect y="14" width="60" height="50" rx="3" fill="#b0305c" /><path d="M30 14v50M0 36h60" stroke="#f3cf7a" strokeWidth="6" /><path d="M30 14c-22-22-28 2 0 0 28 2 22-22 0 0" fill="none" stroke="#f3cf7a" strokeWidth="5" /></g>,
  },
  chips: {
    room: "#f3d9a0",
    inside: <>
      {[338, 430].map((y, r) => <g key={y}><Plank y={y} fill="#8a4a2a" />{at([134, 188, 242, 510, 564, 618], (_, i) => <><rect y={y - 66} width="48" height="62" rx="6" fill="#eef4f3" /><rect x="4" y={y - 48} width="40" height="41" rx="4" fill={["#f2c84b", "#c98a4a", "#7f8f3e", "#e0a02e", "#f0e0b0", "#b5652f"][(i + r * 2) % 6]} /><g fill="none" stroke="#000" strokeOpacity=".16" strokeWidth="2">{[[14, 38], [30, 34], [22, 24], [36, 20], [12, 18]].map(([x, d]) => <ellipse key={d} cx={x} cy={y - d!} rx="8" ry="5" />)}</g><rect x="2" y={y - 74} width="44" height="11" rx="3" fill="#c4281c" /></>)}</g>)}
    </>,
    front: <>
      <Glass base="#b5452a">
        {at([188, 300, 500, 612], (_, i) => <><path d="M-50 592c4-44 96-44 100 0z" fill={["#f2c84b", "#c98a4a", "#f0e0b0", "#7f8f3e"][i]} /><g fill="#fff" fillOpacity=".28" stroke="#000" strokeOpacity=".2" strokeWidth="2">{[[-30, 582], [-12, 568], [8, 580], [26, 572], [0, 562], [38, 586], [-22, 572]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="11" ry="6" transform={`rotate(${x! * 2} ${x} ${y})`} />)}</g></>)}
        <path d="M352 592c4-34 92-34 96 0z" fill="#b5652f" />{at([370, 386, 402, 418, 432], (_, i) => <circle cy={580 - (i % 2) * 8} r="5" fill="#7d3d1c" />)}
      </Glass>
      <g transform="translate(150 440)"><rect y="34" width="104" height="32" rx="5" fill="#dfe6e7" /><rect x="32" y="42" width="42" height="16" rx="2" fill="#26343a" /><path d="M40 50h24" stroke="#ff5c45" strokeWidth="6" strokeDasharray="6 4" /><path d="M-2 18h108l-10 16H8z" fill="#aab6ba" /><path d="M30 18c2-22 42-22 44 0z" fill="#f2c84b" /></g>
    </>,
    side: at([54, 746], () => <><path d="M-40 624l8-46h64l8 46z" fill="#59686e" /><path d="M-24 600h48" stroke="#f0632c" strokeWidth="8" strokeLinecap="round" /><path d="M-48 548h96c-4 34-20 40-48 40s-44-6-48-40z" fill="#2a3033" /><ellipse cy="548" rx="48" ry="11" fill="#d9a23a" /><g fill="#f7dc72">{[[-24, 546], [-6, 551], [14, 545], [28, 550]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="9" ry="4" />)}</g><path d="M22 544l26-54" stroke="#aab6ba" strokeWidth="6" strokeLinecap="round" /></>),
    served: <g transform="translate(464 432) scale(1.150)"><Good form="packet" i={0} /></g>,
  },
  jewellery: {
    room: "#f1dfd0",
    inside: <>
      {[[140, 250], [512, 250]].map(([x, y]) => <g key={x}><rect x={x} y={y} width="148" height="236" rx="4" fill="#6b1f33" /><rect x={x! + 8} y={y! + 8} width="132" height="220" fill="#7d2a40" stroke="#e6b93f" strokeWidth="3" /></g>)}
      {at([180, 248], (_, i) => <g fill="none" stroke="#e6b93f" strokeLinecap="round"><path d="M-22 274c0 40 12 56 22 56s22-16 22-56" strokeWidth="7" strokeDasharray="1 9" /><path d="M-13 274c0 24 7 36 13 36s13-12 13-36" strokeWidth="4" /><circle cy="338" r="8" fill={i ? "#2f8a5b" : "#c4281c"} strokeWidth="4" /></g>)}
      {at([166, 190, 214, 238, 262], () => <><circle cy="386" r="9" fill="none" stroke="#e6b93f" strokeWidth="4" /><path d="M0 414v10" stroke="#e6b93f" strokeWidth="4" /><path d="M-7 426h14l-7 14z" fill="#e6b93f" /><circle cy="458" r="6" fill="#fbf7ee" /></>)}
      <rect x="526" y="268" width="120" height="70" rx="4" fill="#20292c" /><path d="M538 286h44M538 304h44M538 322h44" stroke="#fff3d6" strokeWidth="6" /><path d="M600 286h34M600 304h34M600 322h34" stroke="#f3cf7a" strokeWidth="6" strokeDasharray="6 3" />
      {at([544, 586, 628], (_, i) => <><path d="M-14 384c2 14 26 14 28 0z" fill="#dbe3e6" /><path d="M0 396v34M-13 434h26" stroke="#dbe3e6" strokeWidth="6" strokeLinecap="round" /><path d="M0 380c-7-9 0-12 0-20 0 8 7 11 0 20z" fill="#f3a33a" />{i === 1 && <circle cy="410" r="6" fill="#dbe3e6" />}</>)}
    </>,
    front: <Glass base="#6b1f33">
      <path d="M126 592l10-46h158l10 46z" fill="#5a1a2c" /><path d="M318 592l8-46h148l8 46z" fill="#26343a" /><path d="M498 592l10-46h156l10 46z" fill="#5a1a2c" />
      {at([160, 196, 232, 268], (_, i) => <><circle cy="574" r="9" fill="none" stroke="#e6b93f" strokeWidth="4" /><path d="M-5 562l5-6 5 6-5 5z" fill={i % 2 ? "#e9f3f7" : "#c4281c"} /></>)}
      {[556, 572].map((y) => <path key={y} d={`M340 ${y}c30 12 90 12 120 0`} fill="none" stroke="#dbe3e6" strokeWidth="6" strokeDasharray="1 8" strokeLinecap="round" />)}
      {at([530, 566, 602, 638], () => <circle cy="570" r="13" fill="none" stroke="#e6b93f" strokeWidth="6" />)}
    </Glass>,
    side: at([54, 746], () => <><path d="M-30 624l10-120h40l10 120z" fill="#6b1f33" /><path d="M-26 500c0-26 12-40 14-58h24c2 18 14 32 14 58z" fill="#7d2a40" /><path d="M-13 446c2 34 24 34 26 0" fill="none" stroke="#e6b93f" strokeWidth="6" strokeDasharray="1 8" strokeLinecap="round" /><path d="M-19 462c4 44 34 44 38 0" fill="none" stroke="#e6b93f" strokeWidth="5" /><circle cy="500" r="7" fill="#c4281c" stroke="#e6b93f" strokeWidth="3" /></>),
    served: <g transform="translate(462 456)"><rect y="10" width="76" height="42" rx="5" fill="#7d2a40" /><path d="M0 10h76l-6-12H6z" fill="#5a1a2c" /><path d="M0 30h76" stroke="#e6b93f" strokeWidth="4" /><circle cx="38" cy="30" r="6" fill="#e6b93f" /></g>,
  },
  thindi: {
    room: "#e9eee9",
    inside: <>
      <path d="M130 470h166M504 470h166" stroke="#c6d0d3" strokeWidth="70" /><path d="M130 280h540M130 325h540M130 370h540M130 415h540M175 238v200M220 238v200M265 238v200M535 238v200M580 238v200M625 238v200" stroke="#cdd8d3" strokeWidth="3" />
      <rect x="136" y="250" width="156" height="104" rx="4" fill="#26343a" stroke="#8a2f1d" strokeWidth="5" />{[270, 290, 310, 330].map((y, i) => <path key={y} d={`M150 ${y}h${76 - (i % 2) * 14}M250 ${y}h26`} stroke={i ? "#fff3d6" : "#ffd23f"} strokeWidth="6" strokeLinecap="round" />)}
      <rect x="140" y="424" width="150" height="16" rx="3" fill="#3a4549" /><ellipse cx="184" cy="422" rx="36" ry="8" fill="#f0c987" /><path d="M222 420c10-14 46-14 56 0z" fill="#c9853a" />
      <g fill="#c6d0d3" stroke="#98a5a9" strokeWidth="3">{[392, 366, 340, 314].map((y) => <rect key={y} x="522" y={y} width="78" height="26" rx="5" />)}<path d="M518 314c4-26 82-26 86 0z" /></g><path d="M546 280c-8-10 8-16 0-28M576 280c-8-10 8-16 0-28" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
      <path d="M616 418h48l-4-60h-40z" fill="#c99a3e" /><path d="M622 372h36" stroke="#94691f" strokeWidth="5" />
    </>,
    front: <>
      <rect x="110" y="520" width="580" height="110" fill="#c6d0d3" /><path d="M110 548h580M110 604h580" stroke="#a3b0b4" strokeWidth="4" /><path d="M255 548v56M400 548v56M545 548v56" stroke="#a3b0b4" strokeWidth="4" /><Top fill="#e3e9ea" />
      {at([184, 296], (_, i) => <><ellipse cy="502" rx="54" ry="9" fill="#98a5a9" /><ellipse cy="498" rx="54" ry="9" fill="#e3e9ea" />{i ? <><ellipse cx="-22" cy="490" rx="20" ry="9" fill="#fffdf5" stroke="#d9d4c3" /><ellipse cx="8" cy="487" rx="20" ry="9" fill="#fffdf5" stroke="#d9d4c3" /><circle cx="34" cy="488" r="11" fill="#b5702c" /><circle cx="34" cy="487" r="3" fill="#7d4a1c" /></> : <><path d="M-52 494c20-26 84-30 104-12l-6 10c-24-8-70-4-92 8z" fill="#c9853a" /><path d="M-40 488c22-14 62-18 82-10" fill="none" stroke="#f0c987" strokeWidth="4" /></>}</>)}
    </>,
    side: at([54, 746], () => <><rect x="-4" y="470" width="9" height="150" fill="#7b858a" /><path d="M-26 624h52" stroke="#7b858a" strokeWidth="8" strokeLinecap="round" /><rect x="-48" y="460" width="96" height="13" rx="6" fill="#dfe6e8" /><ellipse cx="-12" cy="456" rx="27" ry="6" fill="#aab6ba" /><path d="M-32 454c6-12 34-12 40 0z" fill="#e2b64a" /><path d="M22 432h18l-3 28h-12z" fill="#c3ccd0" /><ellipse cx="31" cy="432" rx="9" ry="3" fill="#8f5a34" /></>),
    served: <g transform="translate(440 458)"><ellipse cx="50" cy="44" rx="52" ry="12" fill="#98a5a9" /><ellipse cx="50" cy="39" rx="52" ry="12" fill="#e3e9ea" /><path d="M0 34c20-28 80-32 100-12l-6 10c-24-8-66-4-88 8z" fill="#c9853a" /><path d="M12 28c22-14 58-18 76-10" fill="none" stroke="#f0c987" strokeWidth="4" /><circle cx="30" cy="44" r="7" fill="#fffdf5" stroke="#aab6ba" strokeWidth="2" /><circle cx="70" cy="44" r="7" fill="#c4602a" stroke="#aab6ba" strokeWidth="2" /></g>,
  },
  milk: {
    room: "#e4eff5",
    inside: <>
      {[136, 508].map((x) => <g key={x}><rect x={x} y="248" width="156" height="250" rx="6" fill="#2a5fa5" /><rect x={x + 10} y="276" width="136" height="212" fill="#cfe3ee" /><path d={`M${x + 30} 262h96`} stroke="#fff" strokeWidth="7" strokeLinecap="round" /><path d={`M${x + 10} 346h136M${x + 10} 416h136M${x + 10} 486h136`} stroke="#fff" strokeWidth="6" /></g>)}
      {[343, 413, 483].map((y, r) => at([150, 184, 218, 252, 522, 556, 590, 624], (_, i) => (i > 3) === (r === 1) ? <><path d={`M2 ${y - 42}c8 3 18 3 26 0 2 14 2 28 0 40H2c-2-12-2-26 0-40z`} fill="#fff" stroke="#b9c4c7" /><path d={`M1 ${y - 30}h28v14H1z`} fill={["#2a6fb8", "#2f8a5b", "#d98a2e"][r]} /></> : <><rect x="3" y={y - 34} width="24" height="31" rx="4" fill={r ? "#eec04a" : "#f7dc72"} /><rect x="5" y={y - 41} width="20" height="9" rx="2" fill="#2f8a5b" /></>))}
      {at([168, 540], () => <path d="M0 284v190" stroke="#fff" strokeOpacity=".45" strokeWidth="14" />)}
    </>,
    front: <>
      <rect x="110" y="520" width="580" height="110" fill="#fff" /><path d="M110 556c60-22 120 22 190 0s130 22 200 0 130 14 190 0v74H110z" fill="#2a5fa5" /><path d="M110 556c60-22 120 22 190 0s130 22 200 0 130 14 190 0" fill="none" stroke="#c4281c" strokeWidth="6" /><Top />
      <g transform="translate(140 440)"><path d="M0 20h132l-6 46H6z" fill="#3a6ea5" /><path d="M4 34h124M6 50h120" stroke="#28517c" strokeWidth="4" />{[6, 36, 66, 96].map((x, i) => <g key={x}><path d={`M${x} -8c9 3 18 3 27 0v30h-27z`} fill="#fff" stroke="#b9c4c7" /><path d={`M${x} 2h27v11h-27z`} fill={i % 2 ? "#2f8a5b" : "#2a6fb8"} /></g>)}</g>
    </>,
    side: at([52, 748], (_, i) => <>{[582, 540, 498].slice(i).map((y) => <g key={y}><path d={`M-42 ${y}h84v40h-84z`} fill={y === 540 ? "#c4533a" : "#3a6ea5"} /><path d={`M-34 ${y + 13}h68M-34 ${y + 26}h68`} stroke="#000" strokeOpacity=".22" strokeWidth="6" /></g>)}</>),
    served: <g transform="translate(470 428) scale(1.150)"><Good form="dairy" i={0} /></g>,
  },
  sweets: {
    room: "#f6dfb8",
    inside: <>
      <Plank y={352} fill="#a8703a" /><Plank y={436} fill="#a8703a" />
      {[348, 432].map((y, r) => <g key={y}>{at([136, 190, 244, 508, 562, 616], (_, i) => <>{[0, 1].map((k) => <g key={k}><rect y={y - 26 - k * 26} width="50" height="24" rx="2" fill={["#c22a5e", "#e9b13a", "#2f7d6a", "#b3261a"][(i + r + k) % 4]} /><path d={`M25 ${y - 26 - k * 26}v24M0 ${y - 14 - k * 26}h50`} stroke="#fff3cf" strokeWidth="3" /></g>)}</>)}</g>)}
      <path d="M130 254q34 26 68 0 34 26 68 0 34 26 68 0M466 254q34 26 68 0 34 26 68 0 34 26 68 0" fill="none" stroke="#f08a1d" strokeWidth="15" strokeDasharray="0 13" strokeLinecap="round" /><path d="M130 254q34 26 68 0 34 26 68 0 34 26 68 0M466 254q34 26 68 0 34 26 68 0 34 26 68 0" fill="none" stroke="#f7c02e" strokeWidth="9" strokeDasharray="0 26" strokeLinecap="round" />
    </>,
    front: <>
      <Glass base="#a8324a">
        {at([168, 256], (_, i) => <g transform="translate(0 592)">{i ? [[-24, -6], [0, -6], [24, -6], [-12, -18], [12, -18], [0, -30]].map(([x, y]) => <g key={`${x}${y}`}><path d={`M${x! - 13} ${y}l13-7 13 7-13 7z`} fill="#f3ead2" stroke="#cdbf9b" /><path d={`M${x! - 5} ${y}l6-3 4 2-6 3z`} fill="#cfd9dd" /></g>) : <Pile x={0} y={-10} r={11} fill="#dd9a2b" />}</g>)}
        {at([352, 400, 448], (_, i) => <path d="M0 572c4-4 8 1 4 5-6 6-14 0-12-7 2-9 14-12 19-4 6 10-1 20-11 20-11 0-17-9-15-18" fill="none" stroke={i === 1 ? "#f0932b" : "#e8761a"} strokeWidth="5" strokeLinecap="round" />)}
        {at([548, 632], (_, i) => <g transform="translate(0 590)">{i ? [[-28, -14], [-4, -14], [-16, -30], [8, -30], [20, -14]].map(([x, y]) => <g key={x}><rect x={x} y={y} width="20" height="14" fill="#f4e6c2" stroke="#d9c496" /><path d={`M${x! + 6} ${y! + 5}h.1M${x! + 14} ${y! + 9}h.1`} stroke="#6f9a45" strokeWidth="4" strokeLinecap="round" /></g>) : <Pile x={0} y={-10} r={11} fill="#7a3418" rows={2} />}</g>)}
      </Glass>
      <g transform="translate(150 440)"><rect y="34" width="104" height="32" rx="5" fill="#dfe6e7" /><rect x="32" y="42" width="42" height="16" rx="2" fill="#26343a" /><path d="M40 50h24" stroke="#ff5c45" strokeWidth="6" strokeDasharray="6 4" /><path d="M-2 18h108l-10 16H8z" fill="#aab6ba" /><rect x="26" y="-6" width="52" height="24" rx="2" fill="#c22a5e" /><path d="M52-6v24" stroke="#fff3cf" strokeWidth="4" /></g>
    </>,
    side: at([54, 746], (_, i) => i ? <>{[["#c22a5e", 584], ["#e9b13a", 546], ["#2f7d6a", 508]].map(([c, y], k) => <g key={y}><rect x={-40 + k * 5} y={y} width={80 - k * 10} height="36" rx="2" fill={c as string} /><path d={`M0 ${y}v36M${-40 + k * 5} ${(y as number) + 18}h${80 - k * 10}`} stroke="#fff3cf" strokeWidth="4" /></g>)}</> : <><path d="M-38 624l6-54h64l6 54z" fill="#59686e" /><path d="M-22 596h44" stroke="#f0632c" strokeWidth="8" strokeLinecap="round" /><path d="M-50 556h100l-8 18h-84z" fill="#2a3033" /><ellipse cy="556" rx="50" ry="12" fill="#c98a2e" />{[-24, 4, 28].map((x, k) => <path key={x} d={`M${x} ${555 + (k % 2) * 4}c3-2 6 1 3 3-5 3-12 0-10-4 3-5 14-5 17 0 2 5-6 8-13 7`} fill="none" stroke="#f08a1d" strokeWidth="3.500" strokeLinecap="round" />)}</>),
    served: <g transform="translate(456 450)"><rect y="8" width="84" height="50" rx="3" fill="#c22a5e" /><path d="M0 22h84" stroke="#a01f4c" strokeWidth="3" /><path d="M42 8v50" stroke="#ffd97a" strokeWidth="6" /><path d="M42 8c-22-20-28 2 0 0 28 2 22-20 0 0" fill="none" stroke="#ffd97a" strokeWidth="5" /></g>,
  },
  chaat: { // a cart on the pavement
    room: "#8d9a63",
    inside: <>
      <Plank y={360} /><Plank y={452} />
      {at([172, 252, 550, 628], (_, i) => i % 3 ? <><path d="M-26 356c-14-30-4-48 10-54h32c14 6 24 24 10 54z" fill="#b5623a" /><path d="M-20 306h40l6 14h-52z" fill="#c4281c" /><ellipse cy="304" rx="17" ry="5" fill="#8a4526" /></> : <>{[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M-26 ${354 - k * 9}h52l-6-13h-40z`} fill={k % 2 ? "#8f7a3e" : "#a08a4a"} />)}</>)}
      {at([150, 196, 242, 520, 566, 612], (_, i) => <><rect x="0" y="412" width="36" height="36" rx="4" fill="#e6efee" /><rect x="3" y="422" width="30" height="24" rx="3" fill={["#e2a92e", "#8a2f1d", "#6b7a2c", "#d8c08a", "#c4501c", "#e6cf6a"][i]} /><rect x="2" y="405" width="32" height="9" rx="2" fill="#c4281c" /></>)}
      {at([300, 502], () => <><path d="M0 238v26" stroke="#2f3638" strokeWidth="2" /><ellipse cy="272" rx="9" ry="11" fill="#f2cf3a" /><path d="M-9 288l18 4M-9 298l18 4M-9 308l18 4" stroke="#4c8a45" strokeWidth="5" strokeLinecap="round" /></>)}
    </>,
    front: <>
      <rect x="112" y="524" width="576" height="66" fill="#8a4a24" /><path d="M112 534h576M112 580h576" stroke="#f3cf7a" strokeWidth="5" />
      {at([184, 292, 400, 508, 616], (_, i) => <><circle cy="557" r="15" fill={i % 2 ? "#2f7d6a" : "#c22a5e"} /><path d="M0 545v24M-12 557h24M-8 549l16 16M8 549l-16 16" stroke="#fff3cf" strokeWidth="3" strokeLinecap="round" /></>)}
      {[208, 592].map((x) => <g key={x} fill="none" stroke="#3a3330"><circle cx={x} cy="596" r="34" strokeWidth="8" /><path strokeWidth="4" d={`M${x - 34} 596h68M${x} 562v68M${x - 24} 572l48 48M${x + 24} 572l-48 48`} /></g>)}
      <Top />
      <rect x="112" y="398" width="136" height="108" fill="#fff" fillOpacity=".25" /><Pile x={180} y={492} r={12} fill="#dda54a" rows={4} /><path d="M112 398h136v108H112z" fill="none" stroke="#8a4a24" strokeWidth="6" /><path d="M126 410l-4 40" {...shine} strokeOpacity=".9" />
      {at([284, 334], (_, i) => <><path d="M-22 470h44l-5 36h-34z" fill="#c3ccd0" /><ellipse cy="470" rx="22" ry="6" fill="#e3e9ea" /><ellipse cy="470" rx="17" ry="4" fill={i ? "#7a2e1a" : "#5f8f3a"} /><path d="M6 470l12-26" stroke="#8d9a9e" strokeWidth="4" strokeLinecap="round" /></>)}
    </>,
    side: at([48, 752], () => <><path d="M-32 624l8-52M32 624l-8-52M-28 600h56" stroke="#6f4b28" strokeWidth="8" strokeLinecap="round" /><path d="M-26 574c-26-34-10-64 6-70h40c16 6 32 36 6 70z" fill="#b5623a" /><path d="M-30 544c18 10 42 10 60 0l2 12c-20 10-44 10-64 0z" fill="#c4281c" /><ellipse cy="504" rx="22" ry="7" fill="#8a4526" /><path d="M-28 536h56" stroke="#d58a5e" strokeWidth="4" strokeDasharray="5 7" /></>),
    served: <g transform="translate(452 432) scale(1.250)"><Good form="dona" i={1} /></g>,
  },
  paratha: {
    room: "#e4ded0",
    inside: <>
      <path d="M130 300h540M130 352h540M130 404h540M130 456h540M176 238v272M228 238v272M280 238v272M520 238v272M572 238v272M624 238v272" stroke="#fff" strokeOpacity=".7" strokeWidth="4" />
      <rect x="134" y="252" width="158" height="112" rx="4" fill="#1d5c4a" stroke="#ffd97a" strokeWidth="5" />{[274, 296, 318, 340].map((y, i) => <path key={y} d={`M150 ${y}h${80 - (i % 2) * 18}M252 ${y}h24`} stroke={i ? "#fffaf0" : "#ffd97a"} strokeWidth="6" strokeLinecap="round" />)}
      <path d="M134 448h158" stroke="#8a5a3a" strokeWidth="8" />{at([140, 192, 244], (_, i) => <g transform="translate(0 384) scale(.95)"><rect y="10" width="42" height="56" rx="7" fill="#e8efee" /><rect x="4" y="24" width="34" height="38" rx="4" fill={["#c2501c", "#7f8f3e", "#d9a032"][i]} /><rect x="1" width="40" height="13" rx="3" fill="#c4281c" /></g>)}
      <path d="M508 346h160M508 448h160" stroke="#98a5a9" strokeWidth="8" />
      {at([538, 590, 642], (_, i) => <>{[0, 1, 2, 3].map((k) => <ellipse key={k} cy={338 - k * 9} rx="24" ry="6" fill={k % 2 ? "#aab6ba" : "#dfe6e8"} />)}<path d={`M-16 444l-3-${42 + (i % 2) * 10}h38l-3 ${42 + (i % 2) * 10}z`} fill="#c3ccd0" /><path d="M-9 438l-2-30" stroke="#fff" strokeWidth="4" strokeLinecap="round" /></>)}
    </>,
    front: <>
      <rect x="110" y="520" width="580" height="110" fill="#c6d0d3" /><path d="M130 536h540v76H130z" fill="none" stroke="#a3b0b4" strokeWidth="4" /><path d="M310 536v76M490 536v76" stroke="#a3b0b4" strokeWidth="4" /><Top fill="#e3e9ea" />
      <path d="M136 506h148l-10-14H146z" fill="#59686e" /><path d="M160 492q6-9 12 0M192 492q6-9 12 0M224 492q6-9 12 0M254 492q6-9 12 0" fill="#f0832c" /><ellipse cx="210" cy="484" rx="92" ry="13" fill="#23292b" /><ellipse cx="210" cy="480" rx="92" ry="13" fill="#3a4448" />
      {[170, 246].map((x) => <g key={x}><ellipse cx={x} cy="477" rx="35" ry="8" fill="#e6bd74" stroke="#b5843c" strokeWidth="2" /><path d={`M${x - 18} 476h9M${x + 2} 473h10M${x - 4} 480h8M${x + 16} 479h7`} stroke="#8f5220" strokeWidth="3.500" strokeLinecap="round" /></g>)}
      <path d="M190 456c-7-9 7-14 0-24M226 456c-7-9 7-14 0-24" fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="352" cy="500" rx="42" ry="9" fill="#c99a5e" /><ellipse cx="352" cy="496" rx="28" ry="5" fill="#f6ecd2" /><path d="M322 486l60-12" stroke="#a8703a" strokeWidth="9" strokeLinecap="round" />
    </>,
    side: at([54, 746], (_, i) => i ? <><path d="M-34 544h68l8 80h-84z" fill="#d8c3a0" /><path d="M-34 544c8-14 60-14 68 0-10 9-58 9-68 0z" fill="#b99c70" /><Pile x={0} y={542} r={11} fill="#c79a62" rows={2} /><path d="M-22 580h44M-24 596h48" stroke="#b39a70" strokeWidth="4" /></> : <><path d="M-38 624v-54M38 624v-54" stroke="#3a6ea5" strokeWidth="8" strokeLinecap="round" /><rect x="-48" y="558" width="96" height="14" rx="5" fill="#4f86bd" /><path d="M-18 558l-4-52h38l-4 52z" fill="#c3ccd0" /><ellipse cx="-3" cy="506" rx="19" ry="5" fill="#fffdf5" /></>),
    served: <g transform="translate(434 444)"><ellipse cx="58" cy="54" rx="60" ry="14" fill="#98a5a9" /><ellipse cx="58" cy="49" rx="60" ry="14" fill="#e3e9ea" /><ellipse cx="48" cy="43" rx="42" ry="11" fill="#c48a3c" /><ellipse cx="48" cy="39" rx="42" ry="11" fill="#e6bd74" /><path d="M20 38h9M36 33h10M62 42h9M40 45h8" stroke="#9a5c22" strokeWidth="4" strokeLinecap="round" /><path d="M46 38l12-5 10 5-10 6z" fill="#fffdf2" stroke="#ddd6c0" /><circle cx="101" cy="46" r="8" fill="#c2501c" /></g>,
  },
};
