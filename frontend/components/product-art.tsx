/** Original product illustrations, used when a product has no photo. The backdrop follows the category. */
const tones: Record<string, { from: string; to: string }> = {
  Electronics: { from: "#eef0ff", to: "#cfd2ff" },
  Clothing: { from: "#fff0ea", to: "#ffd3c6" },
  Footwear: { from: "#e9f8f2", to: "#c2e9da" },
  Home: { from: "#fff6e0", to: "#ffe2a6" },
};
const fallback = { from: "#f1f2f8", to: "#dcdeea" };

export const categoryTone = (category: string) => tones[category] ?? fallback;

const ink = "#17183b", brand = "#2b2fd4", sun = "#ffb21a", coral = "#f2674a", green = "#0f8a6a";

function drawing(name: string) {
  const n = name.toLowerCase();
  if (n.includes("headphone")) return <>
    <path d="M50 112V94a50 50 0 0 1 100 0v18" fill="none" stroke={ink} strokeWidth="13" strokeLinecap="round" />
    <path d="M58 92a42 42 0 0 1 84 0" fill="none" stroke="#5458e8" strokeWidth="3" strokeLinecap="round" />
    <rect x="35" y="102" width="34" height="58" rx="17" fill={brand} />
    <rect x="131" y="102" width="34" height="58" rx="17" fill={brand} />
    <rect x="60" y="108" width="13" height="46" rx="6" fill={ink} />
    <rect x="127" y="108" width="13" height="46" rx="6" fill={ink} />
    <circle cx="48" cy="131" r="7" fill={sun} /><circle cx="152" cy="131" r="7" fill={sun} />
  </>;
  if (n.includes("keyboard")) return <g transform="rotate(-8 100 104)">
    <rect x="22" y="68" width="156" height="78" rx="12" fill={ink} />
    <rect x="22" y="68" width="156" height="68" rx="12" fill="#2c2e5e" />
    {[0, 1, 2].map((r) => Array.from({ length: 9 }, (_, c) => (
      <rect key={`${r}-${c}`} x={31 + c * 15.5} y={77 + r * 15} width="12" height="11" rx="3"
        fill={r === 0 && c === 0 ? sun : r === 2 && c === 8 ? coral : "#f4f5ff"} />
    )))}
    <rect x="62" y="122" width="76" height="9" rx="3" fill="#f4f5ff" />
  </g>;
  if (n.includes("watch")) return <>
    <path d="M76 70l5-44a8 8 0 0 1 8-7h22a8 8 0 0 1 8 7l5 44z" fill="#3b3d70" />
    <path d="M76 130l5 44a8 8 0 0 0 8 7h22a8 8 0 0 0 8-7l5-44z" fill="#3b3d70" />
    <rect x="58" y="58" width="84" height="88" rx="26" fill={ink} />
    <rect x="66" y="66" width="68" height="72" rx="19" fill={brand} />
    <circle cx="100" cy="102" r="24" fill="none" stroke="#6e72f0" strokeWidth="5" />
    <path d="M100 78a24 24 0 0 1 21 36" fill="none" stroke={sun} strokeWidth="5" strokeLinecap="round" />
    <path d="M100 90v13l9 6" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
    <rect x="142" y="86" width="7" height="18" rx="3" fill={ink} />
  </>;
  if (n.includes("shirt")) return <>
    <path d="M74 40L34 60l15 38 20-7v74a5 5 0 0 0 5 5h52a5 5 0 0 0 5-5V91l20 7 15-38-40-20c-7 17-45 17-52 0z" fill={coral} />
    <path d="M74 40c7 17 45 17 52 0l-7-3c-8 11-30 11-38 0z" fill="#c94a30" />
    <path d="M69 91V66M131 91V66" stroke="#c94a30" strokeWidth="2.5" fill="none" />
    <rect x="106" y="80" width="17" height="19" rx="3" fill="#ff8a70" />
  </>;
  if (n.includes("jacket")) return <>
    <path d="M72 36L44 50 26 152l24 5 12-62v76h76V95l12 62 24-5-18-102-28-14-28 16z" fill="#3d5a99" />
    <path d="M72 36l28 16 28-16-8 34-20-16-20 16z" fill="#6c89c4" />
    <path d="M100 54v117" stroke="#24396b" strokeWidth="3" />
    <path d="M70 92h22v5l-11 6-11-6zM108 92h22v5l-11 6-11-6z" fill="#6c89c4" />
    <path d="M62 160h76" stroke="#24396b" strokeWidth="3" />
    {[74, 112, 130].map((y) => <circle key={y} cx="100" cy={y} r="3.5" fill={sun} />)}
  </>;
  if (n.includes("shoe")) return <g transform="rotate(-9 100 112)">
    <path d="M30 138V88c2-8 10-6 14-1 10 11 24 9 38-4l8 4 30 30c12 10 30 9 46 16 8 4 10 8 9 13z" fill={green} />
    <path d="M140 134c6-14 22-10 34 2 2 2 2 2 1 4h-35z" fill="#0b6b52" />
    <path d="M30 136h145c2 10-4 20-16 20H42c-9 0-13-8-12-20z" fill="#fff" />
    <path d="M32 147h142" stroke="#c9cbe0" strokeWidth="3" />
    <path d="M84 90l-13 14M97 100l-13 14M110 111l-13 13" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" />
    <path d="M36 118c22 14 56 14 84 4" fill="none" stroke={sun} strokeWidth="7" strokeLinecap="round" />
  </g>;
  if (n.includes("bottle")) return <>
    <path d="M82 54h36v12c13 8 18 17 18 30v70a12 12 0 0 1-12 12H76a12 12 0 0 1-12-12V96c0-13 5-22 18-30z" fill={green} />
    <path d="M76 90c0-9 3-15 10-20v102H79a5 5 0 0 1-3-5z" fill="#3fb595" />
    <rect x="78" y="28" width="44" height="28" rx="7" fill={ink} />
    <path d="M88 34v16M100 34v16M112 34v16" stroke="#4a4c82" strokeWidth="3" />
    <rect x="64" y="112" width="72" height="30" fill="#0b6b52" />
    <circle cx="100" cy="127" r="7" fill={sun} />
  </>;
  if (n.includes("lamp")) return <>
    <path d="M99 100l33 8-29 62h-9l28-59z" fill={ink} />
    <path d="M131 108L92 50l8-6 40 62z" fill={ink} />
    <rect x="60" y="168" width="78" height="11" rx="5" fill={ink} />
    <path d="M55 92L20 168h112L85 66z" fill="#fff" opacity=".55" />
    <path d="M92 34L48 61c-4 3-4 7-2 11l9 20 56-34-9-19c-2-6-6-8-10-5z" fill={brand} />
    <ellipse cx="72" cy="80" rx="23" ry="8" transform="rotate(-31 72 80)" fill={sun} />
    <circle cx="134" cy="108" r="8" fill={sun} />
  </>;
  return <>
    <path d="M42 74l58-28 58 28v62l-58 28-58-28z" fill="#c99a5b" />
    <path d="M100 102l58-28v62l-58 28z" fill="#a87b3f" />
    <path d="M42 74l58-28 58 28-58 28z" fill="#e2b87c" />
  </>;
}

export function ProductArt({ name, category, backdrop = true }: { name: string; category: string; backdrop?: boolean }) {
  const tone = categoryTone(category);
  return (
    <svg aria-hidden viewBox="0 0 200 200" className="block aspect-square w-full"
      style={backdrop ? { background: `radial-gradient(circle at 50% 38%, ${tone.from}, ${tone.to})` } : undefined}>
      <ellipse cx="100" cy="178" rx="62" ry="7" fill={ink} opacity=".12" />
      {drawing(name)}
    </svg>
  );
}
