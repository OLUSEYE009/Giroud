import { useEffect, useRef, useState, type ReactNode } from "react";
import { Ico, Pad } from "./primitives";
import Particles from "./Particles";
import { cn } from "../utils/cn";

function clamp(n: number, a = 0, b = 1) {
  return Math.max(a, Math.min(b, n));
}

/** Smooth 0–1 inside [a,b], with fade ramps of `f`. */
function band(p: number, a: number, b: number, f = 0.055) {
  if (p <= a - f || p >= b + f) return 0;
  if (p < a) return (p - (a - f)) / f;
  if (p > b) return 1 - (p - b) / f;
  return 1;
}

const scenes = [
  {
    id: "forge",
    n: "01",
    title: "Forge",
    body: "Giroud reads the repo, the tickets, the deploys — and builds a living model of the project. No onboarding doc. No tribal knowledge.",
    points: [
      { t: "Maps every service and file", d: "across the stack." },
      { t: "Updates as you push", d: "no rebuilds." },
      { t: "One model the agent trusts", d: "for every team." },
    ],
  },
  {
    id: "ask",
    n: "02",
    title: "Ask",
    body: "Talk like you would to a staff engineer. Giroud writes the plan, the code, and the PR — grounded in your actual stack.",
    points: [
      { t: "Knows your exact codebase", d: "not a generic model." },
      { t: "Suggests the next move", d: "before you ask." },
      { t: "Opens PRs you can merge", d: "tests included." },
    ],
  },
  {
    id: "pulse",
    n: "03",
    title: "Pulse",
    body: "Not another dashboard. Giroud watches the work, catches what would break, and only pings you when it matters.",
    points: [
      { t: "Learns what normal looks like", d: "zero config." },
      { t: "Scores issues by blast radius", d: "not volume." },
      { t: "Ships when it's actually green", d: "or waits." },
    ],
  },
];

/* ---------------- mocks ---------------- */

function SourceCard({
  name,
  meta,
  status,
}: {
  name: string;
  meta: string;
  status: "Live" | "Syncing" | "Pending";
}) {
  const color =
    status === "Live" ? "bg-live" : status === "Syncing" ? "bg-sky-400" : "bg-amber-400";
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-[#141414]/90 px-4 py-3.5 backdrop-blur-md">
      <div className="min-w-0 flex-1">
        <div className="text-[14.5px] text-paper">{name}</div>
        <div className="text-[12px] text-fog">{meta}</div>
      </div>
      <div className="flex items-center gap-2 text-[12px] text-fog">
        <span className={cn("h-1.5 w-1.5 rounded-full", color)} />
        {status}
      </div>
    </div>
  );
}

function ForgeMock() {
  return (
    <div className="mx-auto w-full max-w-[320px] space-y-2.5">
      <SourceCard name="GitHub" meta="14,280 files" status="Live" />
      <SourceCard name="Linear" meta="1,042 issues" status="Live" />
      <SourceCard name="Figma" meta="86 frames" status="Syncing" />
      <SourceCard name="Vercel" meta="52 deploys" status="Pending" />
    </div>
  );
}

function AskMock() {
  return (
    <div className="mx-auto w-full max-w-[380px]">
      <div className="rounded-2xl border border-white/10 bg-[#141414]/90 p-4 backdrop-blur-md">
        <div className="px-1 py-3 text-[15px] text-fog">How can I help today?</div>
        <div className="mt-1 flex items-center justify-between px-1 pb-1">
          <button
            aria-label="Add"
            className="grid h-8 w-8 place-items-center rounded-full border border-white/10 text-fog"
          >
            <Ico.Plus className="h-3.5 w-3.5" />
          </button>
          <button
            aria-label="Voice"
            className="grid h-8 w-8 place-items-center rounded-full border border-white/10 text-fog"
          >
            <Ico.Mic className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        {["Plan", "Code", "Review"].map((c) => (
          <span
            key={c}
            className="rounded-full border border-white/10 bg-[#141414]/80 px-3 py-1.5 text-[12px] text-mist"
          >
            {c}
          </span>
        ))}
      </div>
    </div>
  );
}

function Sparkline() {
  return (
    <svg viewBox="0 0 240 72" className="mt-3 h-16 w-full" aria-hidden>
      <path
        d="M0 44 C20 44 28 40 40 38 C58 34 70 48 88 42 C108 34 118 20 140 22 C162 24 170 48 190 36 C206 26 220 18 240 14"
        fill="none"
        stroke="rgba(255,255,255,0.35)"
        strokeWidth="1.4"
      />
      <path
        d="M140 22 C162 24 170 48 190 36 C206 26 220 18 240 14"
        fill="none"
        stroke="#e25c4a"
        strokeWidth="1.5"
      />
      <circle cx="168" cy="40" r="2.4" fill="#e25c4a" />
      <text x="176" y="30" fill="#e25c4a" fontSize="9">
        Anomaly
      </text>
      <text x="188" y="58" fill="rgba(255,255,255,0.4)" fontSize="9">
        Baseline
      </text>
    </svg>
  );
}

function PulseMock() {
  return (
    <div className="mx-auto w-full max-w-[340px] rounded-2xl border border-white/10 bg-[#141414]/92 p-4 backdrop-blur-md">
      <div className="flex items-center justify-between">
        <span className="rounded-md bg-[#e25c4a]/15 px-2 py-0.5 text-[11px] text-[#f07a6c]">
          High severity
        </span>
        <span className="text-[11px] text-fog">2 min ago</span>
      </div>
      <h4 className="mt-3 text-[15px] leading-snug text-paper">
        Checkout tests failed on main
      </h4>
      <p className="mt-1.5 text-[12.5px] leading-relaxed text-fog">
        3 specs in billing.test.ts broke after the rate-limiter PR. Blast radius: payments.
      </p>
      <Sparkline />
      <div className="mt-3 flex items-center justify-between border-t border-white/8 pt-3 text-[11px] text-fog">
        <span>Sent to #eng-alerts</span>
        <span>Held deploy</span>
      </div>
    </div>
  );
}

function ChatBubble({ thinking }: { thinking?: boolean }) {
  return (
    <div className="mx-auto w-full max-w-[420px]">
      <div className="rounded-2xl border border-white/10 bg-[#161616]/90 px-4 py-3.5 backdrop-blur-md">
        <div className="flex items-center justify-between gap-4">
          <p className="text-[13.5px] text-paper sm:text-[14.5px]">
            Can you rebuild checkout without breaking billing?
          </p>
          {thinking && (
            <span className="shrink-0 text-[12px] text-fog [animation:thinking_1.4s_ease-in-out_infinite]">
              Thinking
            </span>
          )}
        </div>
      </div>
      {thinking && (
        <div className="mt-2 rounded-2xl border border-white/8 bg-[#141414]/70 px-4 py-2.5 text-[12.5px] text-fog">
          <span className="text-gold">Reading</span> stripe-webhook.ts · 48 files in /billing
        </div>
      )}
    </div>
  );
}

function SceneCopy({
  scene,
  opacity,
}: {
  scene: (typeof scenes)[number];
  opacity: number;
}) {
  return (
    <div
      className="pointer-events-none absolute inset-0 flex flex-col justify-center"
      style={{ opacity, transform: `translateY(${(1 - opacity) * 16}px)` }}
      aria-hidden={opacity < 0.1}
    >
      <div className={cn("pointer-events-auto max-w-md", opacity < 0.4 && "pointer-events-none")}>
        <h2 className="text-[2.35rem] font-medium tracking-[-0.04em] text-paper sm:text-5xl">
          {scene.title}
        </h2>
        <p className="mt-4 max-w-sm text-[14.5px] leading-relaxed text-fog">
          {scene.body}
        </p>
        <ul className="mt-8 space-y-5">
          {scene.points.map((pt) => (
            <li key={pt.t} className="flex gap-3">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-paper/70" />
              <p className="text-[13.5px] leading-snug text-mist">
                {pt.t} <span className="text-fog">{pt.d}</span>
              </p>
            </li>
          ))}
        </ul>
        <a
          href="#pricing"
          className="mt-8 inline-flex items-center gap-1.5 text-[13px] text-fog transition-colors hover:text-paper"
        >
          Explore more
          <Ico.Chevron className="h-3.5 w-3.5 -rotate-90" />
        </a>
      </div>
    </div>
  );
}

function Ticks({ progress }: { progress: number }) {
  const active = progress < 0.5 ? 0 : progress < 0.75 ? 1 : 2;
  return (
    <div className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 flex-col items-end gap-6 lg:flex xl:right-6">
      {scenes.map((s, i) => (
        <div
          key={s.n}
          className={cn(
            "font-mono text-[11px] tracking-wider transition-colors duration-500",
            i === active ? "text-paper" : "text-white/25",
          )}
        >
          {s.n}
        </div>
      ))}
      <div className="absolute top-0 right-[-14px] h-full w-px bg-white/10">
        <div
          className="w-px bg-paper/70"
          style={{ height: `${clamp((progress - 0.28) / 0.72) * 100}%` }}
        />
      </div>
    </div>
  );
}

function Visual({
  opacity,
  children,
}: {
  opacity: number;
  children: ReactNode;
}) {
  return (
    <div
      className="pointer-events-none absolute inset-0 flex items-center justify-center"
      style={{
        opacity,
        transform: `scale(${0.96 + opacity * 0.04}) translateY(${(1 - opacity) * 10}px)`,
      }}
    >
      {children}
    </div>
  );
}

function StoryFrame({ progress }: { progress: number }) {
  const p = progress;
  const statement = band(p, 0, 0.14, 0.06);
  const chat = band(p, 0.04, 0.24, 0.05);
  const forgeC = band(p, 0.28, 0.48, 0.05);
  const askC = band(p, 0.5, 0.72, 0.05);
  const pulseC = band(p, 0.74, 1, 0.05);
  const forgeV = band(p, 0.26, 0.49, 0.05);
  const askV = band(p, 0.5, 0.73, 0.05);
  const pulseV = band(p, 0.74, 1, 0.05);
  const ticksOn = band(p, 0.24, 1, 0.04);
  const orbitOn = band(p, 0.12, 1, 0.08);
  const fieldOn = band(p, 0, 0.3, 0.08);
  const morph = clamp((p - 0.26) / 0.74);

  const chatY = 58 - clamp((p - 0.06) / 0.16) * 22;

  return (
    <div className="relative h-full overflow-hidden">
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%]"
        style={{ opacity: fieldOn }}
      >
        <Particles mode="flow" density={0.7} interactive={false} className="pointer-events-none h-full w-full" />
      </div>
      {/* statement */}
      <Pad className="relative z-10 h-full">
        <div
          className="absolute inset-x-5 top-[18%] max-w-3xl sm:inset-x-8 lg:inset-x-12 lg:top-[22%]"
          style={{
            opacity: statement,
            transform: `translateY(${(1 - statement) * 24}px)`,
          }}
        >
          <h2 className="text-balance text-[2rem] leading-[1.12] font-medium tracking-[-0.04em] text-paper sm:text-4xl lg:text-[2.75rem]">
            Your team burns weeks on the hard projects. Giroud takes them. You go outside.
          </h2>
        </div>

        {/* floating prompt */}
        <div
          className="absolute inset-x-5 z-20 sm:inset-x-8"
          style={{
            top: `${chatY}%`,
            opacity: chat,
          }}
        >
          <ChatBubble thinking={p > 0.08} />
        </div>

        {/* feature split */}
        <div
          className="absolute inset-x-5 top-[12%] right-5 bottom-10 grid lg:inset-x-12 lg:grid-cols-[0.92fr_1.08fr] lg:items-center"
          style={{ opacity: p > 0.22 ? 1 : 0, pointerEvents: p > 0.26 ? "auto" : "none" }}
        >
          <div className="relative hidden h-[420px] lg:block">
            {scenes.map((s, i) => (
              <SceneCopy
                key={s.id}
                scene={s}
                opacity={i === 0 ? forgeC : i === 1 ? askC : pulseC}
              />
            ))}
          </div>

          <div className="relative h-[340px] sm:h-[400px] lg:h-[520px]">
            <div
              className="pointer-events-none absolute inset-0"
              style={{ opacity: orbitOn }}
            >
              <Particles
                mode="orbit"
                morph={morph}
                density={1.1}
                className="pointer-events-none h-full w-full"
              />
            </div>
            <Visual opacity={forgeV}>
              <ForgeMock />
            </Visual>
            <Visual opacity={askV}>
              <AskMock />
            </Visual>
            <Visual opacity={pulseV}>
              <PulseMock />
            </Visual>
          </div>

          {/* mobile copy under visual */}
          <div className="relative mt-4 h-[200px] lg:hidden">
            {scenes.map((s, i) => (
              <SceneCopy
                key={s.id}
                scene={s}
                opacity={i === 0 ? forgeC : i === 1 ? askC : pulseC}
              />
            ))}
          </div>
        </div>
      </Pad>

      <div style={{ opacity: ticksOn }}>
        <Ticks progress={p} />
      </div>
    </div>
  );
}

export default function Story() {
  const pin = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [usePin, setUsePin] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia(
      "(min-width: 900px) and (prefers-reduced-motion: no-preference)",
    );
    const apply = () => setUsePin(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (!usePin) return;
    const el = pin.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const total = el.offsetHeight - window.innerHeight;
        const scrolled = -r.top;
        setProgress(clamp(scrolled / Math.max(1, total)));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [usePin]);

  if (!usePin) {
    return (
      <section id="story" className="border-t border-white/[0.08]">
        <div id="forge" className="relative min-h-[80vh] overflow-hidden py-16">
          <div className="absolute inset-0 opacity-50">
            <Particles mode="flow" density={0.5} interactive={false} className="pointer-events-none h-full w-full" />
          </div>
          <Pad className="relative">
            <h2 className="max-w-2xl text-[1.85rem] leading-tight font-medium tracking-[-0.035em]">
              Your team burns weeks on the hard projects. Giroud takes them. You go outside.
            </h2>
            <div className="mt-10">
              <ChatBubble thinking />
            </div>
          </Pad>
        </div>
        {scenes.map((s, i) => (
          <div
            key={s.id}
            id={s.id}
            className="relative overflow-hidden border-t border-white/[0.08] py-16"
          >
            <div className="absolute inset-0 opacity-70">
              <Particles
                mode="orbit"
                morph={i / 2}
                density={0.9}
                className="pointer-events-none h-full w-full"
              />
            </div>
            <Pad className="relative grid gap-10">
              <div>
                <h2 className="text-4xl font-medium tracking-[-0.04em]">{s.title}</h2>
                <p className="mt-4 max-w-sm text-[14.5px] leading-relaxed text-fog">{s.body}</p>
                <ul className="mt-8 space-y-4">
                  {s.points.map((pt) => (
                    <li key={pt.t} className="text-[13.5px] text-mist">
                      {pt.t} <span className="text-fog">{pt.d}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="py-6">
                {i === 0 && <ForgeMock />}
                {i === 1 && <AskMock />}
                {i === 2 && <PulseMock />}
              </div>
            </Pad>
          </div>
        ))}
      </section>
    );
  }

  return (
    <section id="story" ref={pin} className="relative h-[440vh] border-t border-white/[0.08]">
      <div id="forge" className="pointer-events-none absolute top-[28%] h-px w-px" />
      <div id="ask" className="pointer-events-none absolute top-[52%] h-px w-px" />
      <div id="pulse" className="pointer-events-none absolute top-[76%] h-px w-px" />
      <div className="sticky top-[58px] h-[calc(100svh-58px)]">
        <StoryFrame progress={progress} />
      </div>
    </section>
  );
}


