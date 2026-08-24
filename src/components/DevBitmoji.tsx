import { useState, useEffect, useRef } from "react";
import Assembly from "./Assembly";

const CODE_LINES = [
  "$ giroud run --repo acme/checkout",
  "  indexing 41,208 files…",
  "  mapping 6 services…",
  "✓ plan ready (12 steps)",
  "✓ wrote billing/webhook.ts",
  "✓ wrote migrations/0042.sql",
  "✓ tests 38/38 passing",
  "✓ PR #284 opened",
  "",
  "→ human input required: none",
];

/* screen rect inside the 400×500 stage, as percentages */
const SCREEN = { left: "13%", top: "10.8%", width: "74%", height: "37.2%" };

function TypedLine({ text, delay }: { text: string; delay: number }) {
  const [chars, setChars] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setStarted(true), delay);
    return () => clearTimeout(t);
  }, [delay]);

  useEffect(() => {
    if (!started || chars >= text.length) return;
    const t = setTimeout(() => setChars((c) => c + 1), 16);
    return () => clearTimeout(t);
  }, [started, chars, text]);

  if (!started) return <div className="h-[18px]" />;

  const tone = text.startsWith("✓")
    ? "text-[#9bff6b]"
    : text.startsWith("$")
      ? "text-paper"
      : text.startsWith("→")
        ? "text-[#d7b48a]"
        : "text-fog";

  return (
    <div className={`font-mono text-[11.5px] leading-[18px] sm:text-[12.5px] ${tone}`}>
      {text.slice(0, chars)}
      {chars < text.length && (
        <span className="anim-blink ml-px inline-block h-[11px] w-[6px] translate-y-[1px] bg-[#9bff6b]" />
      )}
    </div>
  );
}

export default function DevBitmoji() {
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [open]);

  /* gentle parallax — never changes the cursor */
  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    if (!root || !stage) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;

    const onMove = (e: MouseEvent) => {
      const r = root.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      const inside =
        e.clientX >= r.left &&
        e.clientX <= r.right &&
        e.clientY >= r.top &&
        e.clientY <= r.bottom;
      tx = inside ? px * 14 : 0;
      ty = inside ? py * 10 : 0;
    };

    const tick = () => {
      raf = requestAnimationFrame(tick);
      cx += (tx - cx) * 0.06;
      cy += (ty - cy) * 0.06;
      stage.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`;
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      role="button"
      tabIndex={0}
      aria-label={open ? "Close terminal" : "Zoom into the screen"}
      onClick={() => setOpen((v) => !v)}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setOpen((v) => !v);
        }
      }}
      className="relative h-full w-full select-none overflow-hidden bg-[#0a0a0b]"
      style={{ cursor: "pointer" }}
    >
      {/* ambient room light */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[6%] h-[62%] w-[110%] -translate-x-1/2 rounded-[50%] blur-[64px]"
        style={{ background: "rgba(155,255,107,0.075)" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 80% at 50% 0%, transparent 40%, rgba(0,0,0,0.75) 100%)",
        }}
      />

      {/* ================= SCENE ================= */}
      <div
        className="absolute inset-0 flex items-center justify-center transition-all duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{
          opacity: open ? 0 : 1,
          transform: open ? "scale(1.45)" : "scale(1)",
          filter: open ? "blur(12px)" : "blur(0px)",
          pointerEvents: open ? "none" : "auto",
        }}
      >
        <div
          ref={stageRef}
          className="relative aspect-[4/5] h-full max-h-full w-auto max-w-full"
          style={{ willChange: "transform" }}
        >
          {/* ---------- art ---------- */}
          <svg
            viewBox="0 0 400 500"
            className="absolute inset-0 h-full w-full"
            preserveAspectRatio="xMidYMid meet"
            aria-hidden
          >
            <defs>
              <linearGradient id="bezelG" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#232529" />
                <stop offset="100%" stopColor="#121316" />
              </linearGradient>
              <linearGradient id="deskG" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#26262a" />
                <stop offset="100%" stopColor="#131315" />
              </linearGradient>
              <linearGradient id="hoodieG" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#26282c" />
                <stop offset="100%" stopColor="#0e0f11" />
              </linearGradient>
              <linearGradient id="hairG" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2a2018" />
                <stop offset="100%" stopColor="#120d09" />
              </linearGradient>
              <radialGradient id="deskGlow" cx="50%" cy="0%" r="70%">
                <stop offset="0%" stopColor="#9bff6b" stopOpacity="0.13" />
                <stop offset="100%" stopColor="#9bff6b" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* wall glow behind monitor */}
            <ellipse cx="200" cy="150" rx="196" ry="120" fill="url(#deskGlow)" />

            {/* ---------- MONITOR ---------- */}
            {/* outer bezel */}
            <rect
              x="44"
              y="46"
              width="312"
              height="204"
              rx="12"
              fill="url(#bezelG)"
              stroke="rgba(255,255,255,0.10)"
              strokeWidth="1.2"
            />
            {/* screen recess (canvas overlays this exact rect) */}
            <rect x="52" y="54" width="296" height="186" rx="6" fill="#050607" />

            {/* chin + LED */}
            <circle cx="200" cy="245" r="2" fill="#9bff6b" opacity="0.85">
              <animate
                attributeName="opacity"
                values="0.85;0.25;0.85"
                dur="3.2s"
                repeatCount="indefinite"
              />
            </circle>

            {/* stand */}
            <path d="M186 250 L214 250 L219 288 L181 288 Z" fill="#1b1d21" />
            <rect x="152" y="288" width="96" height="8" rx="4" fill="#232529" />
            <rect x="152" y="288" width="96" height="2" rx="1" fill="rgba(255,255,255,0.07)" />

            {/* ---------- DESK ---------- */}
            <rect x="0" y="300" width="400" height="16" fill="url(#deskG)" />
            <rect x="0" y="300" width="400" height="1.5" fill="rgba(255,255,255,0.10)" />
            <rect x="0" y="316" width="400" height="10" fill="#08080a" />
            {/* light pooling on desk */}
            <ellipse cx="200" cy="303" rx="150" ry="10" fill="#9bff6b" opacity="0.05" />

            {/* keyboard */}
            <rect
              x="132"
              y="318"
              width="136"
              height="14"
              rx="3"
              fill="#191b1f"
              stroke="rgba(255,255,255,0.07)"
              strokeWidth="1"
            />
            {Array.from({ length: 11 }).map((_, i) => (
              <rect
                key={i}
                x={138 + i * 11.6}
                y={321}
                width="8"
                height="3.4"
                rx="1"
                fill="rgba(255,255,255,0.10)"
              />
            ))}
            <rect x="164" y="327" width="72" height="3" rx="1.5" fill="rgba(255,255,255,0.08)" />

            {/* mouse */}
            <rect x="286" y="318" width="16" height="13" rx="6.5" fill="#1b1d21" />
            <rect x="293" y="320" width="1.6" height="5" rx="0.8" fill="rgba(255,255,255,0.16)" />

            {/* mug + steam */}
            <rect x="86" y="304" width="22" height="20" rx="3" fill="#2c2e33" />
            <path
              d="M108 309 Q117 313 108 319"
              fill="none"
              stroke="#2c2e33"
              strokeWidth="3"
            />
            <path d="M92 300 Q90 292 94 286" fill="none" stroke="#fff" strokeWidth="1" opacity="0.13">
              <animate
                attributeName="d"
                values="M92 300 Q90 292 94 286;M92 300 Q95 291 91 284;M92 300 Q90 292 94 286"
                dur="5.5s"
                repeatCount="indefinite"
              />
            </path>
            <path d="M100 299 Q103 291 99 285" fill="none" stroke="#fff" strokeWidth="1" opacity="0.09">
              <animate
                attributeName="d"
                values="M100 299 Q103 291 99 285;M100 299 Q97 290 101 283;M100 299 Q103 291 99 285"
                dur="6.8s"
                repeatCount="indefinite"
              />
            </path>

            {/* sticky note */}
            <rect x="318" y="296" width="26" height="22" rx="1.5" fill="#c9b458" opacity="0.5" transform="rotate(-5 331 307)" />
            <rect x="322" y="302" width="16" height="1.4" fill="rgba(0,0,0,0.35)" transform="rotate(-5 331 307)" />
            <rect x="322" y="306" width="12" height="1.4" fill="rgba(0,0,0,0.35)" transform="rotate(-5 331 307)" />

            {/* ---------- CHAIR ---------- */}
            <path
              d="M92 500 L92 404 Q92 374 132 370 L268 370 Q308 374 308 404 L308 500 Z"
              fill="#131417"
              stroke="rgba(255,255,255,0.05)"
              strokeWidth="1"
            />

            {/* ---------- DEV (from behind) ---------- */}
            <g>
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0 0; 0 -2.4; 0 0"
                dur="6.5s"
                repeatCount="indefinite"
              />

              {/* arms reaching to keyboard */}
              <path
                d="M126 470 Q112 392 166 334"
                fill="none"
                stroke="#1c1e22"
                strokeWidth="30"
                strokeLinecap="round"
              />
              <path
                d="M274 470 Q288 392 234 334"
                fill="none"
                stroke="#1c1e22"
                strokeWidth="30"
                strokeLinecap="round"
              />
              {/* hands */}
              <ellipse cx="168" cy="330" rx="12" ry="8.5" fill="#8d6549">
                <animateTransform
                  attributeName="transform"
                  type="translate"
                  values="0 0; 0 -1.4; 0 0.5; 0 0"
                  dur="0.9s"
                  repeatCount="indefinite"
                />
              </ellipse>
              <ellipse cx="232" cy="330" rx="12" ry="8.5" fill="#8d6549">
                <animateTransform
                  attributeName="transform"
                  type="translate"
                  values="0 0.5; 0 0; 0 -1.4; 0 0"
                  dur="1.05s"
                  repeatCount="indefinite"
                />
              </ellipse>

              {/* torso / hoodie */}
              <path
                d="M74 500 Q80 424 138 404 Q200 390 262 404 Q320 424 326 500 Z"
                fill="url(#hoodieG)"
              />
              {/* shoulder seams */}
              <path
                d="M138 406 Q200 396 262 406"
                fill="none"
                stroke="rgba(255,255,255,0.05)"
                strokeWidth="1.5"
              />
              {/* hood down at the back of the neck */}
              <path
                d="M150 408 Q200 452 250 408 Q200 428 150 408 Z"
                fill="#212328"
              />
              <ellipse cx="200" cy="406" rx="54" ry="15" fill="#25272c" />

              {/* neck */}
              <rect x="182" y="376" width="36" height="34" rx="14" fill="#7c5840" />

              {/* head — back of skull */}
              <ellipse cx="200" cy="348" rx="52" ry="55" fill="url(#hairG)" />
              {/* hair crown + strands */}
              <path
                d="M150 342 Q158 300 200 296 Q242 300 250 342 Q240 312 200 308 Q160 312 150 342 Z"
                fill="#33261c"
              />
              {[172, 186, 200, 214, 228].map((x, i) => (
                <path
                  key={x}
                  d={`M${x} ${306 + (i % 2) * 4} Q${x + (i % 2 ? 4 : -4)} 344 ${x} 384`}
                  stroke="#150f0a"
                  strokeWidth="2"
                  fill="none"
                  opacity="0.55"
                />
              ))}
              {/* nape */}
              <path d="M166 386 Q200 404 234 386 Q200 396 166 386 Z" fill="#120c08" />

              {/* rim light from the screen */}
              <path
                d="M149 348 Q157 296 200 292 Q243 296 251 348"
                fill="none"
                stroke="#9bff6b"
                strokeWidth="3"
                opacity="0.30"
                strokeLinecap="round"
              />
              <path
                d="M78 490 Q86 424 140 406"
                fill="none"
                stroke="#9bff6b"
                strokeWidth="2.2"
                opacity="0.14"
                strokeLinecap="round"
              />
              <path
                d="M322 490 Q314 424 260 406"
                fill="none"
                stroke="#9bff6b"
                strokeWidth="2.2"
                opacity="0.14"
                strokeLinecap="round"
              />

              {/* headphones */}
              <path
                d="M146 340 Q200 282 254 340"
                fill="none"
                stroke="#2a2c31"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <path
                d="M146 340 Q200 282 254 340"
                fill="none"
                stroke="#42454b"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <rect x="134" y="338" width="24" height="40" rx="11" fill="#2a2c31" stroke="#3b3e44" strokeWidth="1.2" />
              <rect x="242" y="338" width="24" height="40" rx="11" fill="#2a2c31" stroke="#3b3e44" strokeWidth="1.2" />
              <rect x="140" y="346" width="5" height="24" rx="2.5" fill="rgba(255,255,255,0.06)" />
              <rect x="255" y="346" width="5" height="24" rx="2.5" fill="rgba(255,255,255,0.06)" />
            </g>
          </svg>

          {/* ---------- LIVE SCREEN (locked to the bezel rect) ---------- */}
          <div
            className="absolute overflow-hidden rounded-[6px]"
            style={SCREEN}
          >
            {/* chrome */}
            <div className="flex items-center gap-1.5 border-b border-white/[0.07] bg-[#0f1216] px-2.5 py-[5px]">
              <span className="h-[5px] w-[5px] rounded-full bg-[#ff5f57]" />
              <span className="h-[5px] w-[5px] rounded-full bg-[#febc2e]" />
              <span className="h-[5px] w-[5px] rounded-full bg-[#28c840]" />
              <span className="ml-1.5 font-mono text-[7.5px] leading-none text-fog/70">
                giroud — build
              </span>
              <span className="ml-auto inline-flex items-center gap-1 font-mono text-[7px] leading-none text-[#9bff6b]">
                <span className="h-[3px] w-[3px] rounded-full bg-[#9bff6b]" />
                live
              </span>
            </div>

            {/* the conveyor */}
            <div className="relative h-[calc(100%-19px)] w-full bg-[#08090b]">
              <Assembly />
              {/* scanlines */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-[0.14]"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(to bottom, rgba(255,255,255,0.07) 0 1px, transparent 1px 3px)",
                }}
              />
              {/* glass sheen */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(112deg, rgba(255,255,255,0.075) 0%, rgba(255,255,255,0.02) 30%, transparent 52%)",
                }}
              />
              {/* vignette */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{
                  boxShadow: "inset 0 0 26px rgba(0,0,0,0.75)",
                }}
              />
            </div>
          </div>

          {/* expand affordance */}
          <div
            className="pointer-events-none absolute grid h-8 w-8 place-items-center transition-all duration-300"
            style={{
              left: "84%",
              top: "9%",
              opacity: hover ? 1 : 0.7,
              transform: hover ? "scale(1.08)" : "scale(1)",
            }}
          >
            <span className="absolute inset-0 rounded-full border border-[#9bff6b]/40 [animation:pulse-dot_2.6s_ease-out_infinite]" />
            <span className="grid h-8 w-8 place-items-center rounded-full border border-[#9bff6b]/45 bg-black/75 backdrop-blur">
              <svg
                viewBox="0 0 24 24"
                className="h-3.5 w-3.5 text-[#9bff6b]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M15 3h6v6M21 3l-7 7M9 21H3v-6M3 21l7-7" />
              </svg>
            </span>
          </div>
        </div>
      </div>

      {/* ================= TERMINAL ================= */}
      <div
        className="absolute inset-0 flex items-center justify-center p-5 transition-all duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] sm:p-8"
        style={{
          opacity: open ? 1 : 0,
          transform: open ? "scale(1)" : "scale(0.88)",
          pointerEvents: open ? "auto" : "none",
        }}
      >
        <div className="w-full max-w-[430px] overflow-hidden rounded-xl border border-white/15 bg-[#0d1117] shadow-[0_40px_100px_-30px_rgba(0,0,0,0.95)]">
          <div className="flex items-center gap-1.5 border-b border-white/[0.08] bg-[#161b22] px-3.5 py-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
            <span className="ml-2.5 font-mono text-[11px] text-fog">giroud — zsh</span>
            <span className="ml-auto inline-flex items-center gap-1.5 font-mono text-[10px] text-[#9bff6b]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#9bff6b]" />
              live
            </span>
          </div>

          <div className="px-4 py-4">
            {open &&
              CODE_LINES.map((line, i) => (
                <TypedLine key={i} text={line} delay={180 + i * 340} />
              ))}
          </div>

          <div className="flex items-center justify-between border-t border-white/[0.08] bg-[#0f141a] px-4 py-2.5 font-mono text-[10.5px]">
            <span className="text-fog">the dev is just sitting there</span>
            <span className="text-[#9bff6b]">giroud is doing the work</span>
          </div>
        </div>
      </div>

      {/* close chip */}
      <div
        className="pointer-events-none absolute right-4 top-4 rounded-full border border-white/12 bg-black/70 px-3 py-1 font-mono text-[10.5px] text-mist backdrop-blur transition-opacity duration-500"
        style={{ opacity: open ? 1 : 0 }}
      >
        click to close
      </div>
    </div>
  );
}
