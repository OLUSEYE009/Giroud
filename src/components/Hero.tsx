import { Button, Pad, Reveal } from "./primitives";
import Particles from "./Particles";

const steps = [
  {
    n: "1.",
    t: "Brief",
    d: "Drop the repo, the tickets, the mess. Giroud reads it all.",
  },
  {
    n: "2.",
    t: "Think",
    d: "It maps the architecture, the risks, the plan — before a line is written.",
  },
  {
    n: "3.",
    t: "Ship",
    d: "Code, PRs, tests, deploys. You review. Or you don't.",
  },
];

const logos = [
  "Northwind",
  "Vela",
  "Orbital",
  "Foundry",
  "Kite",
  "Lumen",
  "Capsule",
  "Sisyphus",
  "Acme",
  "Signal",
];

export default function Hero() {
  return (
    <section id="top" className="relative">
      <div className="relative overflow-hidden pt-8 pb-8 lg:pt-12 lg:pb-6">
        <Pad>
          <div className="grid items-start gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-8">
            <div className="relative z-10 max-w-xl pt-2">
              <Reveal>
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[11px] tracking-widest text-fog">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#9bff6b]" />
                  COMPLEX ENGINEERING
                </div>
              </Reveal>
              <Reveal delay={60}>
                <h1 className="text-[2.9rem] leading-[0.96] font-medium tracking-[-0.055em] text-paper sm:text-[3.4rem] lg:text-[3.9rem]">
                  The AI that takes
                  <br />
                  the hard stuff
                  <br />
                  off your plate.
                </h1>
              </Reveal>
              <Reveal delay={120}>
                <p className="mt-6 max-w-[32rem] text-[15px] leading-relaxed text-fog sm:text-[15.5px]">
                  Giroud is the LLM built for complicated projects — the ones that
                  need a staff engineer and a quiet week. Brief it, walk away, and
                  come back to a PR.
                </p>
              </Reveal>
              <Reveal delay={180}>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Button href="#cta" className="h-11 px-5">
                    Start a project
                  </Button>
                  <Button href="#story" variant="ghost" className="h-11 px-5">
                    See how it works
                  </Button>
                </div>
              </Reveal>
              <Reveal delay={240}>
                <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-[12.5px] text-fog">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1 w-1 rounded-full bg-[#9bff6b]" />
                    No credit card
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1 w-1 rounded-full bg-[#9bff6b]" />
                    GitHub & GitLab
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1 w-1 rounded-full bg-[#9bff6b]" />
                    Ships actual PRs
                  </span>
                </div>
              </Reveal>
            </div>

            <Reveal delay={120} className="relative h-[380px] sm:h-[460px] lg:h-[540px]">
              <Particles
                mode="flow"
                density={1.15}
                className="pointer-events-none absolute inset-0 h-full w-full"
              />
              <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex justify-between gap-2">
                <span className="rounded-full border border-white/10 bg-black/50 px-3 py-1 font-mono text-[11px] text-white/50 backdrop-blur">
                  // stochastic gradient vibes
                </span>
                <span className="hidden rounded-full border border-white/10 bg-[#141414]/80 px-3 py-1 font-mono text-[11px] text-mist/60 backdrop-blur sm:inline-block">
                  model.fit(reality)
                </span>
              </div>
            </Reveal>
          </div>
        </Pad>
      </div>

      <Pad>
        <div className="grid gap-8 border-t border-white/[0.08] py-10 sm:grid-cols-3 sm:gap-6 lg:py-14">
          {steps.map((s, i) => (
            <Reveal key={s.n} delay={i * 90}>
              <div>
                <div className="text-[13px] text-fog">
                  {s.n} <span className="text-paper">{s.t}</span>
                </div>
                <p className="mt-3 max-w-xs text-[13.5px] leading-relaxed text-fog">{s.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Pad>

      <div className="border-t border-white/[0.08] py-8">
        <p className="mb-6 px-5 text-center text-[12px] text-fog sm:px-8">
          Trusted by 40k+ builders who'd rather be outside
        </p>
        <div className="marquee-wrap mask-x overflow-hidden">
          <div className="anim-marquee flex w-max">
            {[0, 1].map((dup) => (
              <div key={dup} aria-hidden={dup === 1} className="flex items-center gap-10 pr-10">
                {logos.map((l) => (
                  <span
                    key={l}
                    className="inline-flex items-center gap-2 text-[13.5px] text-mist/70"
                  >
                    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor">
                      <path d="M8 1.4 9.2 6.1 14 8 9.2 9.9 8 14.6 6.8 9.9 2 8 6.8 6.1Z" />
                    </svg>
                    {l}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
