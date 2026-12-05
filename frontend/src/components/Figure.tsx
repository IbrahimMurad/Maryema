/* The design's drawn hijabi figure, for decoration where no photo exists
 * (the home hero, the "New in" tile). Product photos come from the API. */

type Kind = "abaya" | "dress" | "isdal" | "khimar" | "tunic";

type Props = {
  kind: Kind;
  hijab: string;
  outfit: string;
  skin?: string;
  trim?: string;
  /** Crop, in the figure's 120×300 units; fills the box when set. */
  view?: string;
  /** Alt text; leave empty when the figure is decoration. */
  label?: string;
};

const HOODS = {
  112: [
    "M60 14C42 14 34 28 34 44C34 58 38 66 36 76C33 88 28 98 26 112C40 120 80 120 94 112C92 98 87 88 84 76C82 66 86 58 86 44C86 28 78 14 60 14Z",
    "M60 14C78 14 86 28 86 44C86 58 82 66 84 76C87 88 92 98 94 112C84 117 72 118 60 118Z",
  ],
  150: [
    "M60 14C42 14 34 28 34 44C34 58 38 66 36 76C31 96 25 120 22 150C40 160 80 160 98 150C95 120 89 96 84 76C82 66 86 58 86 44C86 28 78 14 60 14Z",
    "M60 14C78 14 86 28 86 44C86 58 82 66 84 76C89 96 95 120 98 150C86 156 72 157 60 157Z",
  ],
  200: [
    "M60 14C42 14 34 28 34 44C34 58 38 66 36 76C30 110 22 160 18 200C40 212 80 212 102 200C98 160 90 110 84 76C82 66 86 58 86 44C86 28 78 14 60 14Z",
    "M60 14C78 14 86 28 86 44C86 58 82 66 84 76C90 110 98 160 102 200C88 208 72 209 60 209Z",
  ],
} as const;

/** Darken a #RRGGBB colour by k (< 1). */
function shade(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16);
  return (
    "#" +
    [(n >> 16) & 255, (n >> 8) & 255, n & 255]
      .map((c) => Math.max(0, Math.min(255, Math.round(c * k))).toString(16).padStart(2, "0"))
      .join("")
  );
}

export function Figure({ kind, hijab, outfit, skin = "#D9AE8E", trim = "#D08478", view, label = "" }: Props) {
  const long = kind === "abaya" || kind === "dress" || kind === "isdal";
  const [outer, half] = HOODS[kind === "khimar" ? 150 : kind === "isdal" ? 200 : 112];
  const hs = shade(hijab, 0.78);
  const os = shade(outfit, 0.74);
  return (
    <svg
      width="100%"
      height="100%"
      viewBox={view ?? "0 0 120 300"}
      preserveAspectRatio={view ? "xMidYMin slice" : "xMidYMax meet"}
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
    >
      <g stroke="#453F3D" strokeWidth="2.2" strokeLinejoin="round">
        <ellipse cx="60" cy="292" rx="42" ry="5" fill="#000000" opacity=".1" stroke="none" />
        {long ? (
          <g>
            <path d="M38 100C26 128 20 160 22 196L38 198C40 166 42 136 48 112Z" fill={os} />
            <path d="M82 100C94 128 100 160 98 196L82 198C80 166 78 136 72 112Z" fill={os} />
            <ellipse cx="30" cy="201" rx="5" ry="6" fill={skin} />
            <ellipse cx="90" cy="201" rx="5" ry="6" fill={skin} />
            <path d="M40 96C34 120 32 150 30 180L20 286C44 292 76 292 100 286L90 180C88 150 86 120 80 96Z" fill={outfit} />
            <path d="M60 96H80C86 120 88 150 90 180L100 286C88 289 74 291 60 291Z" fill={os} opacity=".35" stroke="none" />
            <path d="M48 170L42 284M72 170L78 284" stroke={os} strokeWidth="1.2" fill="none" />
            {kind === "abaya" && <path d="M60 112V290" stroke={trim} strokeWidth="1.6" />}
            {kind === "dress" && <path d="M33 150C50 156 70 156 87 150" stroke={trim} strokeWidth="3" fill="none" />}
          </g>
        ) : (
          <g>
            <path d="M40 100C30 130 28 160 30 190L41 191C42 162 44 134 50 112Z" fill={os} />
            <path d="M80 100C90 130 92 160 90 190L79 191C78 162 76 134 70 112Z" fill={os} />
            <ellipse cx="35" cy="195" rx="5" ry="6" fill={skin} />
            <ellipse cx="85" cy="195" rx="5" ry="6" fill={skin} />
            <path d="M36 196L30 286L57 288L60 216L63 288L90 286L84 196Z" fill={shade(outfit, 0.55)} />
            <path d="M40 96C34 120 32 150 31 176L29 204C46 209 74 209 91 204L89 176C88 150 86 120 80 96Z" fill={outfit} />
            <path d="M60 96H80C86 120 88 150 89 176L91 204C81 207 70 208 60 208Z" fill={os} opacity=".35" stroke="none" />
          </g>
        )}
        <ellipse cx="50" cy="290" rx="7" ry="3" fill="#2A2224" />
        <ellipse cx="70" cy="290" rx="7" ry="3" fill="#2A2224" />
        <path d={outer} fill={hijab} />
        <path d={half} fill={hs} opacity=".35" stroke="none" />
        <ellipse cx="60" cy="48" rx="12.5" ry="16" fill={skin} />
        <path d="M47.5 42C50 32 70 32 72.5 42" stroke={hs} strokeWidth="3" fill="none" />
        <path d="M46 64C52 74 68 74 74 64" stroke={hs} strokeWidth="1.5" fill="none" />
        <circle cx="71" cy="68" r="2.2" fill={trim} stroke="none" />
      </g>
    </svg>
  );
}
