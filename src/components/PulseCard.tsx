import { GiroudMark } from "./Logo";

/** 24 evenly-sampled points, 0-100 scale. */
const SERIES = [
  38, 42, 40, 47, 52, 49, 55, 61, 58, 64, 70, 66,
  72, 68, 75, 81, 77, 83, 79, 86, 90, 87, 93, 96,
];

const W = 260;
const H = 68;
const PAD_X = 2;
const PAD_Y = 8;

function buildPath() {
  const n = SERIES.length;
  const stepX = (W - PAD_X * 2) / (n - 1);
  const pts = SERIES.map((v, i) => ({
    x: PAD_X + i * stepX,
    y: PAD_Y + (1 - v / 100) * (H - PAD_Y * 2),
  }));

  // smooth cubic through points
  let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i === 0 ? 0 : i - 1];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return { d, pts };
}

const { d: LINE, pts: PTS } = buildPath();
const AREA = `${LINE} L ${PTS[PTS.length - 1].x.toFixed(2)} ${H} L ${PTS[0].x.toFixed(2)} ${H} Z`;
const LAST = PTS[PTS.length - 1];

export default function PulseCard() {
  return (
    <div className="w-[290px] rounded-xl border border-white/[0.09] bg-[#131313]/95 p-4 backdrop-blur-md">
      {/* header */}
      <div className="flex items-center gap-2.5">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-white/[0.08] bg-white/[0.04]">
          <GiroudMark size={15} />
        </span>
        <div className="min-w-0 leading-tight">
          <div className="text-[13px] font-medium text-paper">Giroud Pulse</div>
          <div className="truncate text-[11px] text-fog">watching 2,412 specs</div>
        </div>
        <span className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#9bff6b]/25 bg-[#9bff6b]/10 px-2 py-0.5 font-mono text-[9.5px] text-[#9bff6b]">
          <span className="h-1 w-1 rounded-full bg-[#9bff6b]" />
          live
        </span>
      </div>

      {/* metric */}
      <div className="mt-4 flex items-baseline gap-2">
        <span className="font-mono text-[22px] leading-none tracking-tight text-paper">
          96
          <span className="text-[13px] text-fog">%</span>
        </span>
        <span className="font-mono text-[10.5px] text-[#9bff6b]">+18.4%</span>
        <span className="ml-auto font-mono text-[10px] text-fog/70">7d</span>
      </div>

      {/* chart */}
      <div className="mt-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-[68px] w-full overflow-visible"
          preserveAspectRatio="none"
          aria-hidden
        >
          <defs>
            <linearGradient id="pulseFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#9bff6b" stopOpacity="0.26" />
              <stop offset="100%" stopColor="#9bff6b" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* gridlines */}
          {[0.25, 0.5, 0.75].map((g) => (
            <line
              key={g}
              x1="0"
              x2={W}
              y1={PAD_Y + g * (H - PAD_Y * 2)}
              y2={PAD_Y + g * (H - PAD_Y * 2)}
              stroke="rgba(255,255,255,0.05)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          ))}

          <path d={AREA} fill="url(#pulseFill)" />
          <path
            d={LINE}
            fill="none"
            stroke="#9bff6b"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
          {/* endpoint */}
          <circle cx={LAST.x} cy={LAST.y} r="4" fill="#9bff6b" opacity="0.2" />
          <circle
            cx={LAST.x}
            cy={LAST.y}
            r="2.2"
            fill="#9bff6b"
            stroke="#131313"
            strokeWidth="1.2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* x labels */}
        <div className="mt-1.5 flex justify-between font-mono text-[9px] text-fog/55">
          <span>Mon</span>
          <span>Wed</span>
          <span>Fri</span>
          <span>Today</span>
        </div>
      </div>

      {/* footer */}
      <div className="mt-3 flex items-center justify-between border-t border-white/[0.07] pt-3 font-mono text-[10.5px]">
        <span className="text-fog">41.2k files indexed</span>
        <span className="text-[#9bff6b]">0 errors</span>
      </div>
    </div>
  );
}
