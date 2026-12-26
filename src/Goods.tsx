import type { Meta } from "../content/places.ts";
import { CITY_GOODS } from "./CityGoods";

/** One hand of bananas hanging from its crown: tapered fruit, curved the same way, with dark tips. About 60 wide and 66 tall. */
export const Bananas = () => (
  <g strokeLinejoin="round">
    {[[-46, "#d9a520"], [40, "#d9a520"], [-27, "#e8b92e"], [22, "#e8b92e"], [-3, "#f4cf47"]].map(([turn, fill]) => (
      <g key={turn} transform={`rotate(${turn})`}>
        <path d="M-3 0C-4 9-13 16-13 33c0 13 5 22 13 28l4-4c-3-6-4-13-3-22C2 21 5 11 3 0z" fill={fill as string} stroke="#a8780f" strokeWidth="1.500" />
        <path d="M-8 22c-2 12 0 22 6 31" fill="none" stroke="#fff" strokeOpacity=".4" strokeWidth="2" strokeLinecap="round" />
        <path d="M0 61l4-4 2 4-3 3z" fill="#4a3620" />
      </g>
    ))}
    <path d="M-6-9H6L8 5C4 9-4 9-8 5z" fill="#8a7a2e" stroke="#6b5b1c" strokeWidth="1.500" />
  </g>
);

// One product, drawn on a 44 by 66 grid. Used small on the shop shelf and large in the close-up.
export const TINTS = ["#d59a4a", "#a8683a", "#e3c27a", "#8f9e4c", "#c4533a", "#6f8fa8"];
export function Good({ form, i }: { form: Meta["form"]; i: number }) {
  const c = TINTS[i % 6]!;
  const lid = i % 2 ? "#2d6f95" : "#c4281c";
  switch (form) {
    case "jar":
      return (
        <>
          <rect y="12" width="44" height="54" rx="7" fill="#e6efee" /><rect x="4" y="28" width="36" height="35" rx="5" fill={c} />
          <path d="M4 40h36M4 51h36M16 28v35M28 28v35" stroke="#000" strokeOpacity=".12" strokeWidth="2" /><rect x="3" y="2" width="38" height="12" rx="3" fill={lid} />
          <path d="M9 20v38" stroke="#fff" strokeOpacity=".6" strokeWidth="3" strokeLinecap="round" />
        </>
      );
    case "tray":
      return (
        <>
          <path d="M6 40c0-12 14-12 14 0zM24 40c0-12 14-12 14 0z" fill={c} /><path d="M15 26c0-12 14-12 14 0z" fill={c} />
          <path d="M9 37c1-5 6-6 8-3M27 37c1-5 6-6 8-3M18 23c1-5 6-6 8-3" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="2" strokeLinecap="round" />
          <path d="M9 26h26" stroke="#c9b48f" strokeWidth="2.500" /><rect x="0" y="40" width="44" height="6" rx="2" fill="#aab6ba" /><rect x="3" y="46" width="38" height="20" rx="2" fill="#d8c3a0" />
        </>
      );
    case "glass":
      return (
        <>
          <path d="M8 12h28l-4 54H12z" fill="#eef4f3" /><path d="M9.200 22h25.600L31.800 63H12.200z" fill={["#d8453a", "#d9d98a", "#eda52f", "#c9cf8a", "#a9a94e", "#6d3f66"][i % 6]} />
          <path d="M27 24L33 0" stroke={lid} strokeWidth="3" strokeLinecap="round" /><path d="M15 28l1.500 28" stroke="#fff" strokeOpacity=".5" strokeWidth="3" strokeLinecap="round" />
        </>
      );
    case "crate":
      return (
        <>
          <g fill={["#e0b53c", "#dc4a35", "#8fae4d", "#d98a4a", "#5d8a45", "#7a9c48"][i % 6]} stroke="#000" strokeOpacity=".14"><circle cx="9" cy="35" r="8" /><circle cx="22" cy="33" r="8" /><circle cx="35" cy="35" r="8" /><circle cx="16" cy="24" r="8" /><circle cx="29" cy="24" r="8" /></g>
          <rect y="38" width="44" height="28" rx="2" fill={i % 2 ? "#3a6ea5" : "#b98a55"} /><path d="M4 45h36M4 52h36M4 59h36" stroke="#000" strokeOpacity=".22" strokeWidth="3" />
        </>
      );
    case "cloth":
      return (
        <>
          {[0, 1, 2, 3].map((r) => <g key={r}><rect x="1" y={14 + r * 13} width="42" height="12" rx="4" fill={["#f2efe6", "#a8323a", "#4f7ea3", "#d19a3a", "#5d8a6a", "#8a5b86"][(i + r) % 6]} /><path d={`M6 ${22 + r * 13}h32`} stroke="#000" strokeOpacity=".15" strokeWidth="2" /></g>)}
        </>
      );
    case "box":
      return (
        <>
          <rect x="4" y="10" width="36" height="56" rx="2" fill="#fbfcfb" stroke="#c4cfd1" /><rect x="4" y="10" width="36" height="16" fill={["#2c6b46", "#c4281c", "#2d6f95", "#8a5b86", "#d08a2e", "#3a8a8a"][i % 6]} />
          <path d="M22 34v14M15 41h14" stroke={["#2c6b46", "#c4281c", "#2d6f95", "#8a5b86", "#d08a2e", "#3a8a8a"][i % 6]} strokeWidth="5" /><path d="M10 57h24" stroke="#c4cfd1" strokeWidth="3" />
        </>
      );
    case "card":
      return (
        <>
          <path d="M22 0v8" stroke="#6d7a7d" strokeWidth="3" /><rect x="4" y="8" width="36" height="56" rx="3" fill={["#f3d9dc", "#dfe7ee", "#f4e6c4", "#dcebdd", "#eadff0", "#f1e1d4"][i % 6]} />
          <circle cx="22" cy="34" r="11" fill="none" stroke={["#c4281c", "#c79a2c", "#9b2f5c", "#2c6b46", "#5a5f99", "#c0562e"][i % 6]} strokeWidth="4" /><circle cx="22" cy="54" r="3" fill="#c79a2c" />
        </>
      );
    case "packet": // a clear bag of chips tied at the top
      return (
        <>
          <path d="M14 10h16l-3 8 13 10v32c0 4-3 6-6 6H10c-3 0-6-2-6-6V28l13-10z" fill="#eef4f3" stroke="#c4cfd1" /><path d="M7 32h30v26c0 3-2 5-5 5H12c-3 0-5-2-5-5z" fill={["#f2c84b", "#f0e0b0", "#7f8f3e", "#c98a4a", "#b5652f", "#e0a02e"][i % 6]} />
          {i < 3 ? <g fill="none" stroke="#000" strokeOpacity=".2" strokeWidth="1.500">{[[14, 39], [27, 38], [20, 46], [31, 49], [13, 53], [25, 57]].map(([x, y]) => <ellipse key={`${x}${y}`} cx={x} cy={y} rx="6" ry="4" transform={`rotate(${x! * 7} ${x} ${y})`} />)}</g>
            : <g fill="#000" fillOpacity=".17">{[[12, 38], [20, 37], [29, 39], [15, 45], [24, 45], [32, 47], [12, 52], [21, 53], [30, 55], [17, 59]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={i === 4 ? 3.6 : 2.4} />)}</g>}
          <path d="M15 14h14" stroke="#c4281c" strokeWidth="4" strokeLinecap="round" /><path d="M10 34v22" stroke="#fff" strokeOpacity=".6" strokeWidth="2.500" strokeLinecap="round" />
        </>
      );
    case "velvet": { // each piece on its own dark stand
      const gold = "#e6b93f", silver = "#dbe3e6";
      return (
        <>
          <path d="M5 8h34l3 54H2z" fill="#5a1a2c" /><path d="M5 8h34l.6 9H4.500z" fill="#74273c" /><rect y="60" width="44" height="6" rx="2" fill="#3f1220" />
          <g fill="none" stroke={i === 3 || i === 5 ? silver : gold} strokeWidth="3" strokeLinecap="round">
            {i === 0 && <><path d="M11 16c0 22 6 28 11 28s11-6 11-28" strokeDasharray="1 4" /><circle cx="22" cy="48" r="3" fill={gold} /></>}
            {i === 1 && <><circle cx="22" cy="42" r="9" /><path d="M18 29l4-5 4 5-4 5z" fill="#e9f3f7" strokeWidth="1.500" /></>}
            {i === 2 && <><path d="M22 34v14" /><path d="M22 24l3 4 5 1-4 4 1 5-5-3-5 3 1-5-4-4 5-1z" fill="#e9f3f7" strokeWidth="1.500" /></>}
            {i === 3 && [30, 46].map((y) => <g key={y}><path d={`M9 ${y}c6 8 20 8 26 0`} />{[13, 19, 25, 31].map((x) => <circle key={x} cx={x} cy={y + 7 - Math.abs(x - 22) / 5} r="1.500" fill={silver} strokeWidth="1" />)}</g>)}
            {i === 4 && [14, 30].map((x) => <g key={x}><path d={`M${x} 26v7`} /><circle cx={x} cy="39" r="4.500" fill="#fbf7ee" strokeWidth="1.500" /></g>)}
            {i === 5 && <><path d="M12 38c2 7 18 7 20 0z" fill={silver} /><path d="M22 45v8M15 54h14" /><path d="M22 34c-4-5 0-7 0-11 0 4 4 6 0 11z" fill="#f3a33a" stroke="none" /></>}
          </g>
        </>
      );
    }
    case "steel": // breakfast on a steel plate, seen from a little above
      return (
        <>
          <ellipse cx="22" cy="50" rx="22" ry="13" fill="#9fabaf" /><ellipse cx="22" cy="47" rx="22" ry="13" fill="#dfe6e8" /><ellipse cx="22" cy="47" rx="17" ry="9" fill="#c6d0d3" />
          {i === 0 && <><path d="M1 44c8-9 34-13 42-7l-2 7c-9-4-28-1-37 7z" fill="#c9853a" /><path d="M5 43c9-6 25-9 34-6" fill="none" stroke="#f0c987" strokeWidth="2" /></>}
          {i === 1 && <><ellipse cx="14" cy="45" rx="10" ry="6" fill="#fffdf5" stroke="#d9d4c3" /><ellipse cx="22" cy="40" rx="10" ry="6" fill="#fffdf5" stroke="#d9d4c3" /><circle cx="32" cy="47" r="7" fill="#b5702c" /><circle cx="32" cy="47" r="2" fill="#7d4a1c" /></>}
          {i === 2 && [48, 44, 40].map((y) => <g key={y}><ellipse cx="22" cy={y} rx="14" ry="6.500" fill="#f0d9a4" stroke="#c9a05a" /><path d={`M14 ${y}h.1M20 ${y - 2}h.1M27 ${y + 1}h.1M31 ${y - 1}h.1`} stroke="#c9a05a" strokeWidth="2.500" strokeLinecap="round" /></g>)}
          {(i === 3 || i === 4) && <><path d="M9 48c0-18 26-18 26 0-6 5-20 5-26 0z" fill={i === 3 ? "#e2b64a" : "#ee8a2a"} />{[[16, 42], [22, 38], [28, 42], [20, 46], [26, 47]].map(([x, y], n) => <circle key={n} cx={x} cy={y} r="1.800" fill={i === 3 ? ["#4c8a45", "#7d3d1c", "#d2452f"][n % 3] : "#f7dfa8"} />)}</>}
          {i === 5 && <><circle cx="14" cy="42" r="9" fill="#dd9f45" stroke="#b5702c" /><circle cx="24" cy="38" r="9" fill="#e6ad55" stroke="#b5702c" /><path d="M24 50c0-6 14-6 14 0-3 4-11 4-14 0z" fill="#d9c04a" /></>}
        </>
      );
    case "dairy":
      return i < 3 ? ( // soft packets that sag a little
        <>
          <path d="M5 12c10 3 24 3 34 0 3 16 4 36 1 52-11 3-25 3-36 0-3-16-2-36 1-52z" fill="#fff" stroke="#c4cfd1" /><path d="M4 26h36v18H4z" fill={["#2a6fb8", "#2f8a5b", "#d98a2e"][i]} /><path d="M5 13c10 3 24 3 34 0" fill="none" stroke="#9fb2ba" strokeWidth="3" strokeDasharray="2 2" />
          <path d="M22 29c5 6 5 11 0 11s-5-5 0-11z" fill="#fff" /><path d="M9 50h26M12 56h20" stroke="#c4cfd1" strokeWidth="3" />
        </>
      ) : i === 3 ? (
        <><path d="M2 40l9-10h31l-7 10z" fill="#fff3b8" /><path d="M2 40h33v22H2z" fill="#f7dc72" /><path d="M35 40l7-10v22l-7 10z" fill="#dcb93f" /><path d="M8 46h21v9H8z" fill="#2a6fb8" /></>
      ) : i === 4 ? (
        <><rect x="5" y="20" width="34" height="46" rx="6" fill="#eec04a" /><rect x="8" y="10" width="28" height="12" rx="3" fill="#2f8a5b" /><path d="M5 36h34v16H5z" fill="#fffaf0" /><path d="M22 38c4 5 4 10 0 10s-4-5 0-10z" fill="#d98a2e" /><path d="M11 26v36" stroke="#fff" strokeOpacity=".6" strokeWidth="3" strokeLinecap="round" /></>
      ) : (
        <><path d="M3 52h38l-3 12H6z" fill="#c4281c" />{[[6, 40], [18, 40], [30, 40], [12, 28], [24, 28]].map(([x, y]) => <g key={`${x}${y}`}><rect x={x! - 1} y={y} width="11" height="11" rx="1.500" fill="#d99a35" /><path d={`M${x! + 2} ${y! + 4}h.1M${x! + 6} ${y! + 7}h.1`} stroke="#a86a1c" strokeWidth="2" strokeLinecap="round" /></g>)}</>
      );
    case "mithai": // sweets on a paper-lined tray
      return (
        <>
          <path d="M0 52h44l-4 12H4z" fill="#aab6ba" /><path d="M0 52h44l-1.500 5h-41z" fill="#e3e9ea" />
          {i === 0 && <><path d="M3 36h38c0 12-6 18-19 18S3 48 3 36z" fill="#e8f0f0" /><path d="M6 41h32c-1 8-6 11-16 11S7 49 6 41z" fill="#d98a2e" opacity=".7" />{[[13, 37], [31, 37], [22, 31]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="9" fill="#7a3418" /><path d={`M${x! - 5} ${y! - 3}q3-4 7-3`} fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="2" strokeLinecap="round" /></g>)}</>}
          {i === 1 && <><path d="M3 36h38c0 12-6 18-19 18S3 48 3 36z" fill="#cfe3ee" />{[[13, 37], [31, 37], [22, 31]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="9" fill="#fffdf5" stroke="#d6cfba" strokeWidth="1.500" />)}<path d="M4 41c3 9 9 12 18 12s15-3 18-12c-9 4-27 4-36 0z" fill="#b9d4e2" opacity=".75" /></>}
          {i === 2 && [[12, 46], [32, 46], [22, 40], [12, 34], [32, 34], [22, 28]].map(([x, y]) => <g key={`${x}${y}`}><path d={`M${x! - 11} ${y}l11-6 11 6-11 6z`} fill="#f3ead2" stroke="#cdbf9b" /><path d={`M${x! - 11} ${y}v3l11 6 11-6v-3l-11 6z`} fill="#d9caa3" /><path d={`M${x! - 5} ${y}l6-3 4 2-6 3z`} fill="#dfe7ea" /></g>)}
          {i === 3 && [[10, 45], [22, 45], [34, 45], [16, 35], [28, 35], [22, 25]].map(([x, y]) => <g key={`${x}${y}`}><circle cx={x} cy={y} r="8" fill="#dd9a2b" stroke="#b5741a" /><path d={`M${x! - 3} ${y! - 2}h.1M${x! + 3} ${y! - 3}h.1M${x} ${y! + 3}h.1`} stroke="#a8641a" strokeWidth="2.200" strokeLinecap="round" /></g>)}
          {i === 4 && [[13, 43], [31, 43], [22, 29]].map(([x, y]) => <path key={x} d={`M${x} ${y}c3-3 6 1 3 4-4 4-10 0-9-5 1-7 10-9 14-3 4 7-1 14-8 14-8 0-12-7-11-13`} fill="none" stroke="#e8761a" strokeWidth="3.600" strokeLinecap="round" />)}
          {i === 5 && [[2, 40], [23, 40], [12, 27]].map(([x, y]) => <g key={x}><path d={`M${x} ${y}l4-4h15v9l-4 4z`} fill="#d9c496" /><rect x={x} y={y} width="15" height="12" fill="#f4e6c2" /><path d={`M${x! + 4} ${y! + 4}h.1M${x! + 10} ${y! + 7}h.1M${x! + 8} ${y! - 2}h.1M${x! + 14} ${y! - 2}h.1`} stroke="#6f9a45" strokeWidth="2.800" strokeLinecap="round" /></g>)}
        </>
      );
    case "dona": // chaat in a bowl pressed from dry leaves
      return (
        <>
          {i === 1 && [[11, 38], [22, 37], [33, 38], [16, 29], [28, 29]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="8" fill="#dda54a" stroke="#b57a28" /><ellipse cx={x} cy={y! - 3} rx="4" ry="2.500" fill="#6b7a2c" /></g>)}
          {i === 0 && <><ellipse cx="14" cy="38" rx="12" ry="7" fill="#b8702c" stroke="#8f5220" /><ellipse cx="30" cy="36" rx="12" ry="7" fill="#c98236" stroke="#8f5220" /><path d="M7 36c5-4 10 2 15-2M22 34c5-4 10 2 15-2" fill="none" stroke="#4f8a3a" strokeWidth="3" strokeLinecap="round" /><path d="M10 40h6M28 39h7" stroke="#8a2f1d" strokeWidth="2.500" strokeLinecap="round" /></>}
          {i === 2 && <><path d="M4 42c0-20 36-20 36 0z" fill="#fffdf5" stroke="#d9d4c3" /><path d="M9 36c6-6 11 3 17-2 4-3 7-1 9 2" fill="none" stroke="#7a2e1a" strokeWidth="3" strokeLinecap="round" /><path d="M14 30h.1M22 28h.1M30 31h.1M18 38h.1M27 39h.1" stroke="#4f8a3a" strokeWidth="3" strokeLinecap="round" /></>}
          {i === 3 && <><path d="M4 41l8-15 9 14zM16 39l9-17 8 17zM27 41l9-13 5 13z" fill="#dda54a" stroke="#b57a28" strokeLinejoin="round" /><path d="M8 40c4-7 9-3 13-6 5-3 10 0 16 6z" fill="#fffdf5" /><path d="M12 38l5-3M20 38l6-4M29 37l5 2" stroke="#e2a92e" strokeWidth="2" strokeLinecap="round" /></>}
          {i === 4 && <><path d="M3 42l13-23 13 23z" fill="#c9853a" stroke="#935a20" strokeLinejoin="round" /><path d="M19 42l11-17 11 17z" fill="#d9993f" stroke="#935a20" strokeLinejoin="round" /><path d="M8 38c5-7 9 1 14-4 5-4 9 0 14 3" fill="none" stroke="#fffdf5" strokeWidth="4" strokeLinecap="round" /><path d="M12 40h8M27 40h7" stroke="#8a2f1d" strokeWidth="2.500" strokeLinecap="round" /></>}
          {i === 5 && <><circle cx="22" cy="28" r="17" fill="#dda54a" stroke="#b57a28" /><ellipse cx="22" cy="19" rx="11" ry="6" fill="#fffdf5" /><path d="M14 21c4 3 11 3 16-1" fill="none" stroke="#7a2e1a" strokeWidth="2.500" strokeLinecap="round" /><path d="M17 17h.1M23 16h.1M28 18h.1M21 20h.1" stroke="#c4284a" strokeWidth="3" strokeLinecap="round" /></>}
          <path d="M0 42c12 5 32 5 44 0-2 13-10 20-22 20S2 55 0 42z" fill="#8f7a3e" /><path d="M22 46v15M11 45l6 15M33 45l-6 15" stroke="#6d5b2a" strokeWidth="1.500" />
        </>
      );
    case "tawa": // from the paratha shop, on a steel plate
      return (
        <>
          <ellipse cx="22" cy="53" rx="22" ry="11" fill="#9fabaf" /><ellipse cx="22" cy="50" rx="22" ry="11" fill="#dfe6e8" />
          {i < 3 && <><ellipse cx="22" cy="46" rx="19" ry="10" fill="#c48a3c" /><ellipse cx="22" cy="43" rx="19" ry="10" fill="#e6bd74" /><path d="M10 41h5M21 37h6M29 44h5M17 47h5" stroke="#9a5c22" strokeWidth="3" strokeLinecap="round" />
            {i === 0 && <><ellipse cx="14" cy="26" rx="10" ry="8" fill="#c9a266" stroke="#9a7440" /><ellipse cx="29" cy="24" rx="9" ry="8" fill="#d8b478" stroke="#9a7440" /><path d="M11 25h.1M17 28h.1M27 22h.1M32 26h.1" stroke="#8a6636" strokeWidth="2" strokeLinecap="round" /></>}
            {i === 1 && <><path d="M8 27c-3 7 6 9 14 9s17-2 14-9z" fill="#6aa552" /><g fill="#fff8e6" stroke="#d9cda8">{[[14, 25], [22, 21], [30, 25], [22, 28]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="6.500" />)}</g></>}
            {i === 2 && [[9, 24], [23, 24], [16, 13]].map(([x, y]) => <g key={x}><path d={`M${x} ${y}l3-3h11v9l-3 3z`} fill="#ddd6c0" /><rect x={x} y={y} width="11" height="9" fill="#fffdf5" /></g>)}</>}
          {i === 3 && <><path d="M10 10h24l-4 42H14z" fill="#c3ccd0" /><path d="M14 16l3 32" stroke="#fff" strokeWidth="3" strokeLinecap="round" /><path d="M9 10c0-9 26-9 26 0z" fill="#fffdf5" /><ellipse cx="22" cy="10" rx="13" ry="3.500" fill="#fffdf5" stroke="#aab6ba" /><path d="M18 7h.1M25 6h.1" stroke="#6f9a45" strokeWidth="2.500" strokeLinecap="round" /></>}
          {i === 4 && <><path d="M7 34h30c0 11-6 16-15 16S7 45 7 34z" fill="#aab6ba" /><path d="M9 35c0-16 8-18 13-20 4 3 13 5 13 20z" fill="#fffdf2" stroke="#ddd6c0" /><path d="M16 27c3-4 8-5 12-3" fill="none" stroke="#ddd6c0" strokeWidth="2.500" strokeLinecap="round" /></>}
          {i === 5 && <><rect x="8" y="14" width="28" height="37" rx="6" fill="#e8efee" /><path d="M11 26h22v18c0 3-2 5-5 5H16c-3 0-5-2-5-5z" fill="#c2501c" /><path d="M14 31h8v5h-8zM23 38h8v5h-8zM14 42h7v4h-7z" fill="#e0a032" stroke="#7a2e12" /><rect x="7" y="8" width="30" height="9" rx="3" fill="#c4281c" /></>}
        </>
      );
    case "plate": // folders and wrapped rolls sit on these shelves
      return (
        <>
          <rect x="2" y="8" width="12" height="58" rx="2" fill={c} /><rect x="16" y="14" width="12" height="52" rx="2" fill={TINTS[(i + 2) % 6]} /><rect x="30" y="8" width="12" height="58" rx="2" fill={TINTS[(i + 4) % 6]} />
          <path d="M5 20h6M19 26h6M33 20h6" stroke="#fff" strokeOpacity=".75" strokeWidth="4" />
        </>
      );
    default: {
      const City = CITY_GOODS[form];
      return City ? <City i={i} /> : null;
    }
  }
}
