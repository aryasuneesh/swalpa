import type { ReactNode } from "react";
import type { PlaceId } from "../content/places.ts";
// What makes each shop itself: inside (behind the person), front (counter or display), side (on the pavement), served (what you walk away with).
// The person stands between x 304 and 496, so everything inside keeps to the left and right of that.
type Shop = { room: string; inside: ReactNode; front: ReactNode; side?: ReactNode; served: ReactNode; awning?: [string, string] };

const shine = { fill: "none", stroke: "#fff", strokeOpacity: 0.45, strokeWidth: 4, strokeLinecap: "round" } as const;
const at = (xs: number[], draw: (x: number, i: number) => ReactNode) => xs.map((x, i) => <g key={x} transform={`translate(${x} 0)`}>{draw(x, i)}</g>);
const Plank = ({ y, fill = "#6b5442" }: { y: number; fill?: string }) => <path d={`M130 ${y}h166M504 ${y}h166`} stroke={fill} strokeWidth="8" />;
const Top = ({ fill = "#cfd7d9" }: { fill?: string }) => <><rect x="96" y="506" width="608" height="18" rx="3" fill={fill} /><rect x="96" y="506" width="608" height="5" rx="2" fill="#fff" opacity=".6" /></>;
const Glass = ({ base, children }: { base: string; children: ReactNode }) => (
  <>
    <rect x="110" y="520" width="580" height="110" fill={base} /><rect x="122" y="526" width="556" height="76" fill="#fff7e4" /><path d="M122 596h556" stroke="#c9b48f" strokeWidth="6" />
    {children}
    <path d="M150 534l-14 40M420 534l-16 46" {...shine} strokeOpacity=".9" /><path d="M308 526v76M492 526v76" stroke="#aab6ba" strokeWidth="4" /><Top />
  </>
);
const Pile = ({ x, y, r, fill, rows = 3 }: { x: number; y: number; r: number; fill: string; rows?: number }) => (
  <g fill={fill} stroke="#000" strokeOpacity=".13" strokeWidth="2">
    {Array.from({ length: rows }, (_, k) => Array.from({ length: rows + 2 - k }, (_, n) => <circle key={`${k}${n}`} cx={x + (n - (rows + 1 - k) / 2) * r * 1.8} cy={y - k * r * 1.45} r={r} />))}
  </g>
);
const Bananas = () => <><path d="M0 238v26" stroke="#5a4a40" strokeWidth="4" />{[0, 28, 56].map((y) => <g key={y} transform={`translate(0 ${y})`} fill="none" stroke="#e6b935" strokeWidth="13" strokeLinecap="round"><path d="M-4 266c-20 4-26 20-22 34M4 266c20 4 26 20 22 34" /><path d="M0 268v36" stroke="#d3a324" /></g>)}</>;
const Bag = ({ fill }: { fill: string }) => <g transform="translate(464 432)"><path d="M14 14c0-20 28-20 28 0" fill="none" stroke="#59686e" strokeWidth="4" /><path d="M0 14h56l-4 62H4z" fill={fill} /><path d="M16 24l2 42M40 24l-2 42" stroke="#000" strokeOpacity=".12" strokeWidth="3" /></g>;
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
      {at([172, 246, 554, 628], () => <Bananas />)}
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
    inside: <>{at([166, 236, 564, 634], () => <g transform="translate(0 34)"><Bananas /></g>)}<Plank y={436} /><Pile x={176} y={418} r={14} fill="#8fae4d" rows={1} /><Pile x={256} y={418} r={14} fill="#c4412f" rows={1} /><Pile x={552} y={418} r={14} fill="#c4412f" rows={1} /><Pile x={632} y={418} r={14} fill="#e58a2c" rows={1} /></>,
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
};
