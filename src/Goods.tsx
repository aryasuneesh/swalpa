import type { Meta } from "../content/places.ts";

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
    case "plate": // folders and wrapped rolls sit on these shelves
      return (
        <>
          <rect x="2" y="8" width="12" height="58" rx="2" fill={c} /><rect x="16" y="14" width="12" height="52" rx="2" fill={TINTS[(i + 2) % 6]} /><rect x="30" y="8" width="12" height="58" rx="2" fill={TINTS[(i + 4) % 6]} />
          <path d="M5 20h6M19 26h6M33 20h6" stroke="#fff" strokeOpacity=".75" strokeWidth="4" />
        </>
      );
    default:
      return null;
  }
}
