import { useMemo } from "react";

/**
 * Animated "grass while we work" SVG.
 * Left / background: stylized terminal-style code columns + scanning beam (the machine).
 * Right / foreground: a patch of luminous grass blades (the grass you touch).
 *
 * No external assets. All animation via SMIL + CSS keyframes.
 */
export default function GrassMachine() {
  const blades = useMemo(() => {
    const out: {
      x: number;
      h: number;
      tilt: number;
      d: number;
      w: number;
      hue: number;
    }[] = [];
    const seed = (i: number) => {
      const s = Math.sin(i * 9301 + 49297) * 0.5 + 0.5;
      return s;
    };
    const count = 58;
    for (let i = 0; i < count; i++) {
      const r = seed(i);
      const x = (i / (count - 1)) * 360 + (r - 0.5) * 6;
      const h = 46 + r * 110;
      const tilt = (r - 0.5) * 26;
      const d = r * 2.2;
      const w = 0.8 + r * 1.1;
      const hue = r > 0.78 ? 38 : r > 0.55 ? 95 : 110; // gold tips, green body
      out.push({ x, h, tilt, d, w, hue });
    }
    return out;
  }, []);

  const codeCols = useMemo(() => {
    const cols = 22;
    const rows = 18;
    const out: { x: number; w: number; y: number; len: number; op: number }[] = [];
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        if (((c * 7 + r * 13) % 11) > 6) continue;
        const s = Math.sin(c * 13.7 + r * 9.3) * 0.5 + 0.5;
        out.push({
          x: 20 + c * 17,
          w: 3 + s * 10,
          y: 18 + r * 18,
          len: 2 + s * 8,
          op: 0.08 + s * 0.32,
        });
      }
    }
    return out;
  }, []);

  return (
    <div className="relative h-full w-full">
      <svg
        viewBox="0 0 420 580"
        className="absolute inset-0 h-full w-full"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden
      >
        <defs>
          <linearGradient id="blade" x1="0" x2="0" y1="1" y2="0">
            <stop offset="0%" stopColor="#4b6b3a" stopOpacity="0.9" />
            <stop offset="60%" stopColor="#a9c97a" stopOpacity="1" />
            <stop offset="100%" stopColor="#e8d8a8" stopOpacity="1" />
          </linearGradient>
          <linearGradient id="blade-dark" x1="0" x2="0" y1="1" y2="0">
            <stop offset="0%" stopColor="#2a3c22" stopOpacity="0.9" />
            <stop offset="70%" stopColor="#7c9c60" stopOpacity="1" />
            <stop offset="100%" stopColor="#d7b48a" stopOpacity="1" />
          </linearGradient>
          <radialGradient id="glow" cx="50%" cy="90%" r="60%">
            <stop offset="0%" stopColor="#9bff6b" stopOpacity="0.28" />
            <stop offset="60%" stopColor="#9bff6b" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="ground" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#0e0e0e" />
            <stop offset="100%" stopColor="#050505" />
          </linearGradient>
          <linearGradient id="scan" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#c4ff6b" stopOpacity="0" />
            <stop offset="50%" stopColor="#c4ff6b" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#c4ff6b" stopOpacity="0" />
          </linearGradient>
          <filter id="blur-soft">
            <feGaussianBlur stdDeviation="0.6" />
          </filter>
        </defs>

        {/* code grid (the machine) */}
        <g opacity="0.9">
          {codeCols.map((r, i) => (
            <rect
              key={i}
              x={r.x}
              y={r.y}
              width={r.len}
              height={1.5}
              rx={0.7}
              fill="#c8c8c8"
              opacity={r.op}
            />
          ))}
        </g>

        {/* scanning beam */}
        <g>
          <rect x="14" y="0" width="392" height="42" fill="url(#scan)" />
          <rect x="14" y="0" width="392" height="1">
            <animate
              attributeName="y"
              from="-20"
              to="560"
              dur="5.4s"
              repeatCount="indefinite"
              calcMode="spline"
              keySplines="0.4 0 0.6 1"
              keyTimes="0;1"
            />
          </rect>
        </g>

        {/* ground */}
        <rect x="0" y="470" width="420" height="110" fill="url(#ground)" />
        <rect x="0" y="468" width="420" height="1" fill="#ffffff" opacity="0.08" />

        {/* ground glow */}
        <ellipse cx="210" cy="470" rx="220" ry="60" fill="url(#glow)" />

        {/* grass blades */}
        <g filter="url(#blur-soft)" opacity="0.35">
          {blades.map((b, i) => {
            const cx = b.x + 10;
            const cy = 480;
            const midX = cx + b.tilt * 0.4;
            const tipX = cx + b.tilt;
            const tipY = cy - b.h;
            const d = `M ${cx} ${cy} Q ${midX} ${cy - b.h * 0.6} ${tipX} ${tipY}`;
            return (
              <path
                key={"b-" + i}
                d={d}
                stroke={i % 4 === 0 ? "url(#blade)" : "url(#blade-dark)"}
                strokeWidth={b.w}
                strokeLinecap="round"
                fill="none"
              >
                <animateTransform
                  attributeName="transform"
                  type="rotate"
                  values={`${-b.d * 0.5} ${cx} ${cy}; ${b.d * 0.5} ${cx} ${cy}; ${-b.d * 0.5} ${cx} ${cy}`}
                  dur={`${3.2 + (i % 7) * 0.35}s`}
                  repeatCount="indefinite"
                  calcMode="spline"
                  keySplines="0.4 0 0.6 1; 0.4 0 0.6 1"
                  keyTimes="0;0.5;1"
                />
              </path>
            );
          })}
        </g>
        <g>
          {blades.map((b, i) => {
            const cx = b.x + 10;
            const cy = 480;
            const midX = cx + b.tilt * 0.4;
            const tipX = cx + b.tilt;
            const tipY = cy - b.h;
            const d = `M ${cx} ${cy} Q ${midX} ${cy - b.h * 0.6} ${tipX} ${tipY}`;
            return (
              <path
                key={"s-" + i}
                d={d}
                stroke={i % 4 === 0 ? "url(#blade)" : "url(#blade-dark)"}
                strokeWidth={b.w * 0.9}
                strokeLinecap="round"
                fill="none"
              >
                <animateTransform
                  attributeName="transform"
                  type="rotate"
                  values={`${-b.d * 0.5} ${cx} ${cy}; ${b.d * 0.5} ${cx} ${cy}; ${-b.d * 0.5} ${cx} ${cy}`}
                  dur={`${3.2 + (i % 7) * 0.35}s`}
                  repeatCount="indefinite"
                  calcMode="spline"
                  keySplines="0.4 0 0.6 1; 0.4 0 0.6 1"
                  keyTimes="0;0.5;1"
                />
              </path>
            );
          })}
        </g>

        {/* dewdrops */}
        {[62, 134, 218, 302, 372].map((x, i) => (
          <circle key={i} cx={x + 10} cy={470 - (i % 2) * 18} r="1.4" fill="#dfffd1">
            <animate
              attributeName="cy"
              values={`${470 - (i % 2) * 18};${420 - (i % 2) * 18};${470 - (i % 2) * 18}`}
              dur={`${6 + i * 0.7}s`}
              repeatCount="indefinite"
            />
            <animate
              attributeName="opacity"
              values="0;1;1;0"
              dur={`${6 + i * 0.7}s`}
              repeatCount="indefinite"
            />
          </circle>
        ))}

        {/* cursor / hand of god */}
        <g>
          <circle cx="210" cy="0" r="22" fill="#c4ff6b" opacity="0.1">
            <animate
              attributeName="cy"
              values="80;360;80"
              dur="9s"
              repeatCount="indefinite"
            />
          </circle>
          <circle cx="210" cy="0" r="2.5" fill="#c4ff6b">
            <animate
              attributeName="cy"
              values="80;360;80"
              dur="9s"
              repeatCount="indefinite"
            />
            <animate
              attributeName="opacity"
              values="0.2;1;0.2"
              dur="9s"
              repeatCount="indefinite"
            />
          </circle>
        </g>
      </svg>
    </div>
  );
}
