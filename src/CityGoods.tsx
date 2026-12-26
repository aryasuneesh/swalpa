import type { ReactNode } from "react";
// Products that only some cities sell, on the same 44 by 66 grid as Goods. Index i follows the order of the words in places.ts.
const dots = (at: number[][], r: number, fill: string) => <g fill={fill}>{at.map(([x, y]) => <circle key={`${x},${y}`} cx={x} cy={y} r={r} />)}</g>;
const each = (at: number[][], draw: (n: number) => ReactNode) => at.map(([x, y], n) => <g key={n} transform={`translate(${x} ${y})`}>{draw(n)}</g>);
const GRAINS = [[13, 42], [18, 37], [24, 35], [30, 39], [16, 46], [23, 42], [29, 45], [21, 48]];

function Leaf({ i }: { i: number }) { // on a cut banana leaf
  return <>
    <path d="M1 50C4 36 38 34 43 46c1 4-1 10-4 13C28 64 8 64 2 58c-1-2-2-5-1-8z" fill="#4f9150" /><path d="M2 53c14 3 28 2 40-3" fill="none" stroke="#a9cf8c" strokeWidth="2" /><path d="M12 45l-2 14M22 44v18M32 43l3 14" stroke="#3b7a40" strokeWidth="1" />
    {i < 3 && <><path d="M8 51c0-24 28-24 28 0-6 5-22 5-28 0z" fill={["#c9823a", "#fdfbf0", "#f0cf45"][i]} />{i === 0 ? <>{dots(GRAINS, 1.6, "#f3dba6")}{dots([[15, 41], [27, 38], [22, 46]], 2.6, "#6a9a3e")}</> : i === 1 ? dots([[15, 43], [22, 36], [29, 43], [24, 47]], 1.5, "#3f4a2a") : <>{dots(GRAINS, 1.6, "#fff3b0")}{dots([[18, 40], [27, 42], [22, 47]], 2.2, "#b5702c")}</>}</>}
    {i === 3 && <>{each([[13, 49], [31, 49], [22, 41]], () => <><ellipse rx="11" ry="6.500" fill="#fffdf5" stroke="#d6d0bd" /><path d="M-6-2q5-3 10-1" fill="none" stroke="#fff" strokeWidth="2" /></>)}</>}
    {i === 4 && each([[12, 48], [32, 48], [22, 38]], () => <><circle r="9" fill="#b5702c" stroke="#8a4f1c" /><circle r="3" fill="#4f9150" /><path d="M-5-4q3-3 7-3" fill="none" stroke="#dba463" strokeWidth="2" strokeLinecap="round" /></>)}
    {i === 5 && <><path d="M8 34h28l-4 20H12z" fill="#c3ccd0" /><ellipse cx="22" cy="34" rx="14" ry="5" fill="#e3e9ea" /><ellipse cx="22" cy="34" rx="11" ry="3.500" fill="#f3dfb4" />{dots([[17, 33], [23, 35], [27, 33]], 1.8, "#b5702c")}</>}
  </>;
}
const Petals = ({ n, r, fill, w = 4 }: { n: number; r: number; fill: string; w?: number }) => <>{Array.from({ length: n }, (_, k) => <ellipse key={k} cy={-r} rx={w} ry={r} fill={fill} stroke="#000" strokeOpacity=".12" transform={`rotate(${k * 360 / n})`} />)}</>;
function Flower({ i }: { i: number }) { // in a cane basket
  return <>
    {i === 0 && <><path d="M6 44c0-34 32-34 32 0" fill="none" stroke="#4f8a45" strokeWidth="4" />{each([[6, 42], [7, 33], [11, 25], [17, 20], [24, 19], [30, 22], [35, 28], [38, 36], [38, 44], [14, 38], [22, 34], [30, 38], [22, 42]], () => <Petals n={5} r={3} w={1.8} fill="#fffef6" />)}</>}
    {i === 1 && each([[12, 38], [31, 38], [21, 26]], () => <><circle r="10" fill="#b8283a" /><path d="M-6 0c2-8 10-8 11-1 0 5-7 6-7 1 0-3 4-3 4-1" fill="none" stroke="#7d1526" strokeWidth="2" /></>)}
    {i === 2 && each([[10, 40], [22, 38], [34, 40], [16, 28], [28, 28]], (n) => <><Petals n={10} r={4.500} w={2} fill={n % 2 ? "#f2c230" : "#f6d65c"} /><circle r="2.500" fill="#c98a1c" /></>)}
    {i === 3 && each([[14, 42], [31, 40]], () => <>{[-50, 50, -25, 25, 0].map((a) => <ellipse key={a} cy="-11" rx="5" ry="12" fill={a ? "#e58aa8" : "#f3b3c6"} stroke="#c4648a" transform={`rotate(${a})`} />)}</>)}
    {i === 4 && [8, 17, 26, 35].map((x, k) => <g key={x}><path d={`M${22 + (x - 22) / 2} 50L${x} ${12 + k % 2 * 6}`} stroke="#5b8f3f" strokeWidth="2.500" />{[0, 8, 16, 24].map((d) => <circle key={d} cx={x + (22 - x) * d / 76} cy={14 + k % 2 * 6 + d} r="3.600" fill="#fffef6" stroke="#d6d0bd" />)}</g>)}
    {i === 5 && <><circle cx="22" cy="28" r="17" fill="none" stroke="#3f7a3a" strokeWidth="8" strokeDasharray="4 2" /><circle cx="22" cy="28" r="17" fill="none" stroke="#7fae58" strokeWidth="3" strokeDasharray="1 5" strokeLinecap="round" /><circle cx="22" cy="45" r="4" fill="#d9583b" /></>}
    <path d="M0 46h44l-5 19H5z" fill="#c39a63" /><path d="M2 53h40M4 59h36M12 46l3 19M22 46v19M32 46l-3 19" stroke="#8a6239" strokeWidth="2" />
  </>;
}
function Tub({ i }: { i: number }) { // a filled box, seen a little from above
  const fill = ["#ecc04a", "#b8602a", "#7a4a3a", "#8a5a2a", "#a8391c", "#fffdf5"][i];
  return <>
    <path d="M1 34h42l-4 29c-1 3-33 3-34 0z" fill="#eef4f3" stroke="#c4cfd1" /><path d="M3 42h38l-3 20c-2 2-30 2-32 0z" fill={fill} opacity=".85" /><ellipse cx="22" cy="34" rx="21" ry="10" fill="#fff" stroke="#c4cfd1" /><ellipse cx="22" cy="34" rx="18" ry="8" fill={fill} />
    {i === 0 && <>{dots([[14, 32], [27, 37]], 2.4, "#c4281c")}<path d="M20 31l6-2M17 37l5 1" stroke="#4c8a45" strokeWidth="2.500" strokeLinecap="round" /></>}
    {i === 1 && <><path d="M12 33l8 2M26 31l7 3" stroke="#5d8a45" strokeWidth="5" strokeLinecap="round" />{dots([[22, 38], [30, 38]], 2.4, "#e58a2c")}</>}
    {i === 2 && each([[14, 31], [28, 31], [21, 36]], () => <><ellipse rx="7" ry="5.500" fill="#4d2a55" /><path d="M-4-2q4-2 7 0" fill="none" stroke="#9a74a4" strokeWidth="1.500" /><path d="M5-4l4-3" stroke="#5d8a45" strokeWidth="3" strokeLinecap="round" /></>)}
    {i === 3 && each([[12, 33], [20, 30], [29, 32], [17, 38], [26, 38], [34, 35]], () => <><circle r="4" fill="#5b8f3f" stroke="#33602a" /><circle r="1.300" fill="#e8f0cf" /></>)}
    {i === 4 && <>{each([[15, 32], [28, 34]], () => <path d="M-7 2c-1-8 10-9 13-2 1 5-9 7-13 2z" fill="#c9702c" stroke="#7d2a12" />)}<path d="M19 38l4 1M32 29l3 1" stroke="#4c8a45" strokeWidth="2.500" strokeLinecap="round" /></>}
    {i === 5 && <path d="M12 34c5-5 12 3 19-2" fill="none" stroke="#d9d4c3" strokeWidth="2" strokeLinecap="round" />}
  </>;
}
const Momo = ({ fill }: { fill: string }) => <><path d="M-10 5C-11-4-4-8 0-11c4 3 11 7 10 16-4 4-16 4-20 0z" fill={fill} stroke="#000" strokeOpacity=".18" /><path d="M0-10l-5 9M0-10v10M0-10l5 9" stroke="#000" strokeOpacity=".22" strokeWidth="1.400" /></>;
function Steam({ i }: { i: number }) {
  return <>
    <ellipse cx="22" cy="54" rx="22" ry="10" fill="#c9d2d4" /><ellipse cx="22" cy="51" rx="22" ry="10" fill="#fff" stroke="#c4cfd1" />
    {i < 4 && <>{each([[12, 46], [32, 46], [22, 36]], () => <Momo fill={["#f7f0dc", "#f3e6b8", "#efe0cc", "#d9702c"][i]!} />)}{i === 3 ? <path d="M9 45l5-3M29 45l5-3M19 35l5-3" stroke="#6a2410" strokeWidth="2.500" strokeLinecap="round" /> : <path d="M16 22c-4-6 4-8 0-14M28 22c-4-6 4-8 0-14" fill="none" stroke="#b9c9ce" strokeWidth="2.500" strokeLinecap="round" />}{i === 1 && <path d="M18 51h7v5h-7z" fill="#fffdf5" stroke="#d6cfba" />}{i === 0 && <path d="M18 54h8" stroke="#5b8f3f" strokeWidth="4" strokeLinecap="round" />}{i === 2 && <circle cx="22" cy="54" r="4" fill="#c4281c" />}</>}
    {i === 4 && <><path d="M4 50c0-26 36-26 36 0-8 6-28 6-36 0z" fill="#d9a24a" /><path d="M8 46c8-10 10 6 16-4s8 6 12 2M12 38c6-6 8 4 13-2s6 2 8 4M10 51c8-6 14 2 24-3" fill="none" stroke="#a8702a" strokeWidth="2.500" strokeLinecap="round" /><path d="M14 42l5-3M27 45l5 2" stroke="#5b8f3f" strokeWidth="3" strokeLinecap="round" /><path d="M23 35l5 1M17 48l4 1" stroke="#d2452f" strokeWidth="3" strokeLinecap="round" /></>}
    {i === 5 && each([[22, 50], [20, 41], [24, 32]], () => <g transform="rotate(-10)"><rect x="-17" y="-5" width="34" height="10" rx="5" fill="#c9853a" stroke="#935a20" /><ellipse cx="15" rx="3" ry="4" fill="#7fae58" /><path d="M-11-2h14" stroke="#efc588" strokeWidth="2" strokeLinecap="round" /></g>)}
  </>;
}
function Platform({ i }: { i: number }) { // a station sign over its platform, in the colour of its line
  const line = ["#f2c230", "#c4281c", "#d9489a", "#f2c230", "#6b4a9a", "#2a6fb8"][i];
  return <>
    <path d="M9 12v46M35 12v46" stroke="#7b858a" strokeWidth="3" /><rect y="8" width="44" height="22" rx="2" fill="#26343a" /><rect y="8" width="44" height="6" rx="2" fill={line} /><path d="M7 20h22M7 25h14" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" /><path d="M34 19l5 4-5 4z" fill="#fff" />
    <rect x="3" y="38" width="38" height="18" rx="5" fill="#dfe4e6" stroke="#aab6ba" /><path d="M3 50h38" stroke={line} strokeWidth="4" /><rect x="7" y="41" width="8" height="6" fill="#4d626c" /><rect x="18" y="41" width="8" height="6" fill="#4d626c" /><rect x="29" y="41" width="8" height="6" fill="#4d626c" /><path d="M0 60h44" stroke="#f2c230" strokeWidth="4" /><path d="M0 64h44" stroke="#8d9698" strokeWidth="4" />
  </>;
}
function Book({ i }: { i: number }) {
  if (i === 5) return <><rect x="3" y="14" width="30" height="50" rx="2" fill="#2f7d6a" /><rect x="8" y="22" width="20" height="13" fill="#fffaf0" /><path d="M11 27h14M11 31h9" stroke="#9fb2ba" strokeWidth="2" /><path d="M7 14v50" stroke="#1f5f50" strokeWidth="3" /><path d="M39 12v42l-3 8-3-8V12z" fill="#2a5fb0" /><path d="M33 20h6" stroke="#fff" strokeWidth="3" /></>;
  const cover = ["#c4533a", "#8a4f86", "#f2c230", "#8a6239", "#24425e"][i];
  return <>
    <path d="M6 8h33v54H9c-4 0-6-2-6-5V12c0-3 1-4 3-4z" fill="#f4ecd8" stroke="#c9b48f" /><path d="M6 6h34v50H9c-4 0-6 2-6 4V10c0-3 1-4 3-4z" fill={cover} /><path d="M9 6v50" stroke="#000" strokeOpacity=".18" strokeWidth="2" />
    {i === 0 && <><circle cx="29" cy="18" r="5" fill="#ffe9a6" /><path d="M13 44l8-14 5 8 4-5 7 11z" fill="#6b1f1a" /></>}
    {i === 1 && <path d="M17 42c2-14 8-22 17-26-1 10-5 18-14 22M17 42l10-14" fill="none" stroke="#f7e6f3" strokeWidth="2.500" strokeLinecap="round" />}
    {i === 2 && <><path d="M25 16c7 0 10 6 8 11-2 4-5 6-8 8-3-2-6-4-8-8-2-5 1-11 8-11z" fill="#c4281c" /><path d="M25 35c-4 5 3 6 0 13" fill="none" stroke="#24425e" strokeWidth="2" /></>}
    {i === 3 && <><path d="M15 42h20M18 40V28h14v12M16 27l9-9 9 9z" fill="none" stroke="#f3dfb4" strokeWidth="2.500" strokeLinejoin="round" /><path d="M25 40v-7" stroke="#f3dfb4" strokeWidth="4" /></>}
    {i === 4 && <><rect x="14" y="16" width="21" height="14" fill="#f3cf7a" /><path d="M17 21h15M17 26h10" stroke="#24425e" strokeWidth="2" /><path d="M14 38h21M14 43h21" stroke="#f3cf7a" strokeWidth="2" /></>}
  </>;
}
const Fin = ({ w, h, fill, belly }: { w: number; h: number; fill: string; belly: string }) => <><path d={`M${-w} 0C${-w / 2} ${-h} ${w / 2} ${-h} ${w} 0C${w / 2} ${h} ${-w / 2} ${h} ${-w} 0z`} fill={fill} /><path d={`M${-w} 0C${-w / 2} ${h} ${w / 2} ${h} ${w} 0z`} fill={belly} /><path d={`M${w - 2} 0l7-6v12z`} fill={fill} /><circle cx={-w + 5} cy="-1" r="1.500" fill="#1d2629" /><path d={`M${-w + 9}-3q3 3 0 6`} fill="none" stroke="#1d2629" strokeOpacity=".4" /></>;
function Fish({ i }: { i: number }) { // on crushed ice
  return <>
    <path d="M0 44h44l-4 20H4z" fill="#3a6ea5" /><path d="M4 52h36M5 58h34" stroke="#28517c" strokeWidth="2" /><path d="M0 46c3-9 8-5 11-9 5-4 9 1 13-2 5-3 9 2 12 1 5 1 7 5 8 10z" fill="#e8f4f8" stroke="#c3d9e0" />
    {i === 0 && <g transform="translate(20 34) rotate(-8)"><Fin w={19} h={8} fill="#6f8794" belly="#dbe6ea" /><path d="M-6-3h.1M0-4h.1M6-3h.1" stroke="#3d5058" strokeWidth="3" strokeLinecap="round" /></g>}
    {i === 1 && each([[17, 24], [21, 32], [17, 40]], () => <Fin w={14} h={5} fill="#4f7a94" belly="#dfe9ec" />)}
    {i === 2 && each([[14, 36], [30, 36], [22, 26]], () => <><path d="M-7 4C-9-8 6-10 7 0c-3-3-7-3-8 0 0 3 2 5 5 5-5 3-10 2-11-1z" fill="#e88a6a" stroke="#b5563a" /><path d="M-6-3l-7-5M-5-5l-4-7" stroke="#b5563a" /></>)}
    {i === 3 && <g transform="translate(22 34)"><path d="M-9 4l-8 6M-10 0l-9 1M9 4l8 6M10 0l9 1" stroke="#a84a2a" strokeWidth="2.500" strokeLinecap="round" /><path d="M-9-4l-6-8M9-4l6-8" stroke="#a84a2a" strokeWidth="3.500" /><path d="M-19-13c0-6 8-7 8 0l-4-1zM19-13c0-6-8-7-8 0l4-1z" fill="#c4603a" /><ellipse rx="12" ry="8.500" fill="#c4603a" stroke="#8a3a1c" /><circle cx="-4" cy="-8" r="1.600" fill="#1d2629" /><circle cx="4" cy="-8" r="1.600" fill="#1d2629" /></g>}
    {i === 4 && <g transform="translate(20 32)"><path d="M-17 0C-9-17 7-15 13-1 7 13-9 15-17 0z" fill="#c3d0d6" stroke="#8fa3ab" /><path d="M11-1l12-11-4 11 4 11z" fill="#9fb2ba" /><path d="M-4-10l6-7 4 9M-4 10l6 7 4-9" fill="#9fb2ba" /><circle cx="-11" cy="-2" r="1.800" fill="#1d2629" /></g>}
    {i === 5 && <g transform="translate(22 32)"><path d="M-18 0L-2-9 9-6V6L-2 9z" fill="#ecd2d6" stroke="#c49aa2" /><path d="M-18 0l8-10 2 6M-18 0l8 10 2-6" fill="#dcb6bd" /><circle cx="6" cy="-3" r="1.800" fill="#1d2629" /><path d="M9-5c7-5 7 3 13-1M9-1c7-2 7 4 13 2M9 3c6 0 6 6 12 6" fill="none" stroke="#c49aa2" strokeWidth="2.500" strokeLinecap="round" /></g>}
  </>;
}
const Paper = () => <><path d="M3 28h38L25 65h-5z" fill="#f1ead8" stroke="#cfc3a4" /><path d="M10 34h22M13 41h16M16 48h10" stroke="#8d9698" strokeOpacity=".6" strokeWidth="1.600" /></>;
function Cone({ i }: { i: number }) {
  return <>
    {i === 0 && <>{dots([[8, 26], [16, 25], [24, 26], [33, 26], [12, 19], [21, 18], [30, 19]], 5, "#e3bd72")}<path d="M10 14l7 4M23 11l6 5M33 14l-4 6" stroke="#b7cc4a" strokeWidth="3.500" strokeLinecap="round" /><path d="M17 23l4-1M27 24l4 1" stroke="#fffdf5" strokeWidth="2.500" strokeLinecap="round" /><Paper /></>}
    {i === 2 && <>{each([[9, 25], [18, 23], [27, 25], [35, 25], [14, 16], [24, 15]], (n) => <g transform={`rotate(${n * 40})`}><ellipse rx="6" ry="4" fill="#b5683a" stroke="#8a4a22" /></g>)}<Paper /></>}
    {i === 1 && <>{[[10, -22], [22, 0], [34, 20]].map(([x, a]) => <g key={x} transform={`translate(${x} 34) rotate(${a})`}><path d="M-6 16C-9 0-4-14 0-18c4 4 9 18 6 34-3 3-9 3-12 0z" fill="#d9942c" stroke="#a8641a" /><path d="M0-18v-7" stroke="#4c8a45" strokeWidth="3.500" strokeLinecap="round" /></g>)}<path d="M0 50h44l-5 12H5z" fill="#f1ead8" stroke="#cfc3a4" /></>}
    {i === 3 && <g transform="rotate(14 22 34)"><path d="M14 40c-8 4-8 16 6 24M30 40c8 4 8 16-6 24" fill="#7fae58" stroke="#4c8a45" /><rect x="13" y="4" width="18" height="46" rx="9" fill="#efc23a" /><path d="M16 12h12M15 19h14M15 26h14M15 33h14M15 40h14M19 6v42M25 6v42" stroke="#c98a1c" strokeWidth="1.500" /><path d="M17 16h4M24 23h4M18 30h4M23 37h4" stroke="#4a3018" strokeWidth="3" strokeLinecap="round" /></g>}
    {i === 4 && <><circle cx="22" cy="36" r="21" fill="#eccb85" stroke="#c99a4a" /><circle cx="17" cy="31" r="14" fill="#f3d99c" opacity=".7" />{each([[12, 30], [25, 26], [32, 38], [19, 43], [28, 49]], () => <circle r="3" fill="none" stroke="#c99a4a" strokeWidth="1.500" />)}</>}
    {i === 5 && <><path d="M22 30v36" stroke="#b98a55" strokeWidth="3" /><g fill="#f08ab4">{[[12, 24], [32, 24], [22, 14], [15, 34], [29, 34], [22, 26]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="11" />)}</g><path d="M13 18c5-5 9-4 12-2M16 32c5 3 9 2 13-1" fill="none" stroke="#fbc9dc" strokeWidth="3" strokeLinecap="round" /></>}
  </>;
}
function Bangle({ i }: { i: number }) {
  const ring = (y: number, c: string, w = 5) => <g key={y}><ellipse cx="22" cy={y} rx="17" ry="7" fill="none" stroke={c} strokeWidth={w} /><path d={`M8 ${y + 3}q5 4 11 4`} fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="1.500" /></g>;
  const base = <><path d="M22 14v46" stroke="#6b5442" strokeWidth="8" /><path d="M4 62h36" stroke="#6b5442" strokeWidth="7" strokeLinecap="round" /></>;
  return <>
    {i === 0 && <>{base}{[50, 38, 26].map((y, k) => <g key={y}>{ring(y, ["#b0305c", "#2f7d6a", "#d9942c"][k]!, 8)}{dots([[8, y + 3], [15, y + 6], [22, y + 7], [29, y + 6], [36, y + 3]], 1.6, "#fff3c0")}</g>)}</>}
    {i === 1 && <>{base}{[53, 48, 43, 38, 33, 28, 23].map((y, k) => ring(y, k % 3 === 2 ? "#e6b93f" : k < 3 ? "#c4281c" : "#2f8a4e", 3))}</>}
    {i === 2 && <>{base}{[48, 32].map((y) => <g key={y}>{ring(y, "#e6b93f", 3)}{dots([[6, y + 2], [11, y + 5], [17, y + 7], [24, y + 7], [31, y + 6], [37, y + 3]], 3, "#fbf7ee")}</g>)}</>}
    {i === 3 && <><rect x="3" y="8" width="38" height="54" rx="3" fill="#fffaf0" stroke="#d9b7bd" />{each([[14, 22], [30, 22]], () => <><circle r="2.500" fill="#c79a2c" /><path d="M-7 16C-7 4 7 4 7 16z" fill="#e6b93f" stroke="#b5862a" /><path d="M-6 20h.1M0 21h.1M6 20h.1" stroke="#c4281c" strokeWidth="4" strokeLinecap="round" /></>)}</>}
    {i === 4 && <><rect x="3" y="8" width="38" height="54" rx="3" fill="#fbeec4" stroke="#d9c07a" /><path d="M8 15h28" stroke="#b0305c" strokeWidth="5" />{each([[13, 28], [22, 28], [31, 28], [13, 40], [22, 40], [31, 40], [13, 52], [22, 52], [31, 52]], (n) => <circle r={2.4 + n % 3} fill={["#c4281c", "#7a1f3d", "#b0305c"][n % 3]} />)}</>}
    {i === 5 && each([[14, 24], [30, 34], [15, 48]], (n) => <><circle r="11" fill="none" stroke={["#3a8ac4", "#e06a9a", "#f2b23a"][n]} strokeWidth="5" /><circle r="11" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="1 7" strokeLinecap="round" /></>)}
  </>;
}
function Handi({ i }: { i: number }) {
  const rice = (a: string, b: string) => <><path d="M4 42c0-26 36-26 36 0-8 5-28 5-36 0z" fill={a} />{[[10, 36], [16, 30], [23, 26], [30, 31], [34, 37], [20, 37], [27, 39], [13, 41]].map(([x, y], n) => <path key={n} d={`M${x} ${y}l4-${n % 3}`} stroke={n % 3 ? "#fffdf0" : b} strokeWidth="2.500" strokeLinecap="round" />)}</>;
  return <>
    {i < 3 && <>{rice(["#eec25a", "#e3a94a", "#f0dc9a"][i]!, ["#d9702c", "#b5501c", "#6a9a3e"][i]!)}
      {i === 0 && <><path d="M17 30c-6-4-2-14 6-13 7 1 8 9 3 13l8 6-3 3-8-7c-2 1-4 0-6-2z" fill="#b5602a" stroke="#7d3a14" /></>}
      {i === 1 && each([[15, 29], [28, 28]], () => <><path d="M-6 3c-2-8 9-11 12-3 1 6-8 8-12 3z" fill="#6f3320" stroke="#43190d" /><circle cx="2" r="2.500" fill="#f1ead8" /></>)}
      {i === 2 && <><path d="M12 32l6-3M27 26l6 3" stroke="#e58a2c" strokeWidth="5" strokeLinecap="round" />{dots([[20, 33], [25, 34], [22, 24]], 2.6, "#5d9a3a")}</>}
      <path d="M12 44l5-3" stroke="#4c8a45" strokeWidth="3" strokeLinecap="round" /></>}
    {i === 3 && <><ellipse cx="22" cy="40" rx="19" ry="7" fill="#a8703a" /><path d="M10 39c5-4 9 3 14-1 4-3 7 0 10 1" fill="none" stroke="#6f3f1c" strokeWidth="3" strokeLinecap="round" /><path d="M16 36l4 1M28 42l4-1" stroke="#4c8a45" strokeWidth="2.500" strokeLinecap="round" /><path d="M29 35l6-1" stroke="#f2dc6a" strokeWidth="4" strokeLinecap="round" /></>}
    {i === 4 && <><ellipse cx="22" cy="40" rx="19" ry="7" fill="#b5602a" /><path d="M9 41c5-7 11-6 15-3M21 43c4-7 9-7 13-5" fill="none" stroke="#5b8f3f" strokeWidth="5" strokeLinecap="round" /><path d="M24 38l4-3M34 38l4-3" stroke="#3b6a2a" strokeWidth="2.500" /></>}
    {i === 5 && <><path d="M6 40l12-10 13 5-12 11z" fill="#d9822c" /><path d="M6 40v5l13 6v-5z" fill="#a8551a" /><path d="M20 32l11-7 9 6-9 9z" fill="#e39a3c" /><path d="M14 36l5 2M29 30l4 2" stroke="#fffdf0" strokeWidth="3" strokeLinecap="round" />{dots([[22, 38], [32, 34]], 1.8, "#7fae58")}</>}
    <path d="M1 41h42c0 12-9 20-21 20S1 53 1 41z" fill="#b5713a" /><path d="M1 41h42" stroke="#d99a5c" strokeWidth="4" strokeLinecap="round" /><path d="M7 48c3 6 9 9 15 9" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="2.500" strokeLinecap="round" />
  </>;
}
function Sack({ i }: { i: number }) {
  if (i === 3) return <><path d="M6 10h32l3 54H3z" fill="#fff" stroke="#c4cfd1" /><path d="M6 10h32l1 14H5z" fill="#2a6fb8" /><path d="M13 36h18v14H13z" fill="#dfeaf2" /><circle cx="22" cy="43" r="5" fill="#2a6fb8" /><path d="M9 57h26" stroke="#c4281c" strokeWidth="4" /></>;
  return <>
    <path d="M4 34c0-20 36-20 36 0z" fill={["#fbf7ea", "#eab63a", "#ead9b8", "", "#6b3a22", "#c4281c"][i]} />
    {i === 0 && [[12, 28], [19, 24], [26, 27], [31, 31], [16, 32], [23, 31]].map(([x, y]) => <path key={x} d={`M${x} ${y}l3-1`} stroke="#cfc6a8" strokeWidth="2" strokeLinecap="round" />)}
    {i === 1 && dots([[11, 30], [17, 25], [24, 23], [30, 28], [21, 30], [27, 32]], 2, "#c98a1c")}
    {i === 4 && <path d="M11 30c5-6 9 2 14-4 4-3 6 1 9 4M16 24c5-3 8 1 12-1" fill="none" stroke="#3f1f10" strokeWidth="3" strokeLinecap="round" />}
    {i === 5 && <path d="M30 24c5-1 7-5 8-9M31 25c-4 3-9 2-11-1 4-2 9-2 11 1z" fill="#8f1a12" stroke="#4c8a45" strokeWidth="1.500" />}
    <path d="M3 34h38c3 8 3 22 0 30H3c-3-8-3-22 0-30z" fill="#cdb084" /><path d="M1 32h42v7H1z" fill="#b9986a" /><path d="M10 40v22M18 40v24M26 40v24M34 40v22" stroke="#a88a5c" strokeOpacity=".7" strokeWidth="1.500" /><rect x="13" y="46" width="18" height="11" fill="#fffaf0" /><path d="M16 51.500h12" stroke="#c4281c" strokeWidth="2.500" />
  </>;
}
export const CITY_GOODS: Record<string, (p: { i: number }) => ReactNode> = { leaf: Leaf, flower: Flower, tub: Tub, steam: Steam, platform: Platform, book: Book, fish: Fish, cone: Cone, bangle: Bangle, handi: Handi, sack: Sack };
