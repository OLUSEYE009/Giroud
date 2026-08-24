import { Pad, Reveal } from "./primitives";
import DevBitmoji from "./DevBitmoji";
import PulseCard from "./PulseCard";

const quote =
  "Pulse caught a failing checkout three weeks before our dashboards would have shown it. That gap used to cost us weekends.";

const tools = ["Git", "Linear", "Figma", "+"];

export default function Proof() {
  return (
    <section className="relative overflow-hidden border-t border-white/[0.08]">
      <Pad className="relative py-16 lg:py-24">
        {/* main content */}
        <div className="grid items-end gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
          {/* left */}
          <div className="relative z-10 max-w-lg">
            <Reveal>
              <div className="text-[3.25rem] leading-none font-medium tracking-[-0.045em] text-paper sm:text-6xl">
                12 hours
              </div>
              <p className="mt-3 text-[14.5px] text-fog">saved per week across the eng team</p>
            </Reveal>

            <Reveal delay={100}>
              <div className="quote-chroma mt-10 max-w-md text-[15px] leading-relaxed text-mist">
                <span className="q-c" aria-hidden>
                  "{quote}"
                </span>
                <span className="q-r" aria-hidden>
                  "{quote}"
                </span>
                <span className="q-base">"{quote}"</span>
              </div>
            </Reveal>

            <Reveal delay={180}>
              <div className="mt-6 flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/[0.04] font-mono text-[11px] text-mist">
                  MK
                </span>
                <div className="leading-tight">
                  <div className="text-[13.5px] text-paper">Maya Kessler</div>
                  <div className="text-[12px] text-fog">Staff Engineer, Northwind</div>
                </div>
              </div>
            </Reveal>

            {/* graph + tools — left side, desktop only */}
            <Reveal delay={260}>
              <div className="mt-12 hidden flex-wrap items-start gap-3 lg:flex">
                <div className="anim-float">
                  <PulseCard />
                </div>
                <div
                  className="anim-float grid w-[132px] shrink-0 grid-cols-2 gap-2.5"
                  style={{ animationDelay: "-2.6s" }}
                >
                  {tools.map((t) => (
                    <div
                      key={t}
                      className="grid aspect-square place-items-center rounded-xl border border-white/[0.08] bg-[#131313]/95 text-[12px] text-fog backdrop-blur-md transition-colors duration-300 hover:border-white/20 hover:text-paper"
                    >
                      {t === "+" ? <span className="text-[15px] text-mist/45">+</span> : t}
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>

          {/* right — dev + conveyor on screen */}
          <Reveal delay={140}>
            <div className="relative h-[440px] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0c0c0c] sm:h-[520px] lg:h-[580px]">
              <DevBitmoji />
            </div>
          </Reveal>
        </div>
      </Pad>

      <svg width="0" height="0" className="absolute" aria-hidden>
        <filter id="chroma-cyan">
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0
                    0 1 0 0 0.4
                    0 0 1 0 1
                    0 0 0 1 0"
          />
        </filter>
        <filter id="chroma-red">
          <feColorMatrix
            type="matrix"
            values="1 0 0 0 1
                    0 0.2 0 0 0
                    0 0 0.2 0 0
                    0 0 0 1 0"
          />
        </filter>
      </svg>
    </section>
  );
}
