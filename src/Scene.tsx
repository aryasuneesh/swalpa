// The shopfront. Drawn from photos of ordinary streets in Kochi and Bengaluru:
// tin and acrylic boards, roller shutters, steel pots, ribbed glasses, biscuit jars, a payment stand.
export type SceneProps = { city: "ml" | "kn"; sign: string; en: string; lit: boolean; open: boolean; served?: boolean; talking?: boolean; current: boolean; label: string };

const Jar = ({ x, fill, lid }: { x: number; fill: string; lid: string }) => (
  <g transform={`translate(${x} 0)`}>
    <rect x="0" y="12" width="44" height="54" rx="7" fill="#e6efee" opacity=".9" />
    <rect x="4" y="28" width="36" height="35" rx="5" fill={fill} />
    <path d="M4 40h36M4 51h36" stroke="#000" strokeOpacity=".12" strokeWidth="2" />
    <rect x="3" y="2" width="38" height="12" rx="3" fill={lid} />
    <path d="M9 20v38" stroke="#fff" strokeOpacity=".6" strokeWidth="3" strokeLinecap="round" />
  </g>
);

export default function Scene({ city, sign, en, lit, open, served, talking, current, label }: SceneProps) {
  const ml = city === "ml";
  return (
    <svg className={`scene ${city} ${lit ? "lit" : ""} ${open ? "open" : ""} ${talking ? "talking" : ""} ${served ? "hasOrder" : ""} ${current ? "current" : ""}`} aria-hidden={!current} viewBox="0 0 800 700" preserveAspectRatio="xMidYMid slice" role="img" aria-label={label}>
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
      {ml ? (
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

      {/* inside */}
      <g clipPath={`url(#door-${city})`}>
        <rect x="130" y="238" width="540" height="272" className="inside" />
        <rect x="300" y="249" width="200" height="7" rx="3.5" fill="#fffef2" />
        <rect x="150" y="334" width="500" height="8" fill="#6b5442" />
        <g transform="translate(0 268)">
          <Jar x={160} fill="#d59a4a" lid="#c4281c" /><Jar x={214} fill="#a8683a" lid="#c4281c" /><Jar x={268} fill="#e3c27a" lid="#2d6f95" />
          <Jar x={490} fill="#8a4b2c" lid="#2d6f95" /><Jar x={544} fill="#e2b45a" lid="#c4281c" /><Jar x={598} fill="#c77f42" lid="#c4281c" />
        </g>
        {/* shopkeeper */}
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
      </g>
      <g className="onCounter">
        <g transform="translate(170 428)">
          <path className="steam" d="M34 0c-10-12 10-18 0-32M56 2c-10-12 10-18 0-32" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
          <path d="M4 24h86l-7 54H11z" fill="#aab6ba" /><path d="M16 30l4 42" stroke="#eef4f5" strokeWidth="7" strokeLinecap="round" /><ellipse cx="47" cy="24" rx="45" ry="8" fill="#7e8c91" /><ellipse cx="47" cy="24" rx="37" ry="5" fill="#a5683a" />
          <path d="M90 32h34" stroke="#3a3f41" strokeWidth="8" strokeLinecap="round" />
        </g>
        <g transform="translate(588 428)">
          <path d="M6 78h52l-6-10H12z" fill="#3c4a4f" /><rect width="64" height="70" rx="5" fill="#fff" stroke="#b9c4c7" /><rect x="8" y="7" width="48" height="6" rx="3" fill="#2d6f95" />
          <path d="M12 20h14v14H12zM38 20h14v14H38zM12 46h14v14H12zM32 40h6v6h-6zM42 42h10v6H42zM34 52h8v8h-8zM46 54h6v6h-6z" fill="#23292b" />
        </g>
        <g className="served">
          {ml ? (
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
      {/* street */}
      <rect y="610" width="800" height="26" fill="#aeb4b3" /><rect x="110" y="524" width="580" height="106" fill="none" />
      <path d="M0 636h800v64H0z" fill="#6e7475" />
      {[0, 160, 320, 480, 640].map((x) => <rect key={x} x={x} y="624" width="80" height="14" fill="#2c3335" />)}
      {[80, 240, 400, 560, 720].map((x) => <rect key={x} x={x} y="624" width="80" height="14" fill="#eef0ec" />)}

      {/* board */}
      <path d="M190 74v24M610 74v24" stroke="#4b5659" strokeWidth="6" />
      <rect x="126" y="92" width="548" height="134" rx="4" fill="#000" opacity=".16" transform="translate(5 7)" />
      <rect x="126" y="92" width="548" height="134" rx="4" className="board" /><rect x="133" y="99" width="534" height="120" rx="2" fill="none" className="rim" strokeWidth="3" />
      <text x="400" y={ml ? 176 : 163} textAnchor="middle" className="signText" lang={ml ? "ml" : "kn"}>{sign}</text>
      <text x="400" y={ml ? 209 : 212} textAnchor="middle" className="signEn">{en}</text>
      {[142, 658].map((x) => [108, 210].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r="3.500" fill="#7d8789" />))}

      {/* leaves */}
      <g className="leaves" fill={ml ? "#3f7d4e" : "#4c7f43"}>
        <g transform="translate(-480 0) scale(1.6)"><path d="M800 0v92c-26 14-44-4-52-22-22 8-44-8-40-30-20-4-30-22-24-40z" /><path d="M800 0v54c-20 8-36-6-38-24-18 2-30-12-28-30z" fill="#61a066" /></g>
      </g>
    </svg>
  );
}
