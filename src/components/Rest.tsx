import { useState, type ReactNode } from "react";
import { Button, Ico, LiveDot, Pad, Reveal } from "./primitives";
import Particles from "./Particles";
import { cn } from "../utils/cn";

const stack = [
  "GitHub",
  "GitLab",
  "Linear",
  "Jira",
  "Figma",
  "Vercel",
  "AWS",
  "Postgres",
  "Stripe",
  "Slack",
  "Notion",
  "Datadog",
];

export function Integrations() {
  return (
    <section className="border-t border-white/[0.08] py-20 sm:py-28">
      <Pad>
        <Reveal>
          <p className="text-[13px] text-fog">Connect your stack</p>
          <h2 className="mt-4 max-w-xl text-3xl leading-[1.12] font-medium tracking-[-0.035em] text-paper sm:text-4xl">
            Giroud plugs into the tools you already use. Then it does the work.
          </h2>
        </Reveal>
        <div className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.08] sm:grid-cols-3 lg:grid-cols-6">
          {stack.map((s, i) => (
            <Reveal key={s} delay={i * 40}>
              <div className="flex h-[88px] items-center justify-center bg-void text-[13.5px] text-mist transition-colors duration-300 hover:bg-white/[0.03] hover:text-paper">
                {s}
              </div>
            </Reveal>
          ))}
        </div>
      </Pad>
    </section>
  );
}

function IconRing() {
  return (
    <svg viewBox="0 0 32 32" className="h-8 w-8 text-paper/70" aria-hidden>
      <circle cx="16" cy="16" r="11" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.25" />
      <circle
        cx="16"
        cy="16"
        r="11"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeDasharray="22 48"
        className="spin-origin [animation:spin-slow_6s_linear_infinite]"
      />
    </svg>
  );
}
function IconEq() {
  return (
    <svg viewBox="0 0 32 32" className="h-8 w-8 text-paper/70" aria-hidden>
      {[8, 13, 18, 23].map((x, i) => (
        <rect
          key={x}
          x={x}
          y="8"
          width="3"
          height="16"
          rx="0.5"
          fill="currentColor"
          className="origin-bottom [animation:eq_1.4s_ease-in-out_infinite]"
          style={{
            transformOrigin: `${x + 1.5}px 24px`,
            animationDelay: `${i * 0.18}s`,
          }}
        />
      ))}
    </svg>
  );
}
function IconBars() {
  return (
    <svg viewBox="0 0 32 32" className="h-8 w-8 text-paper/70" aria-hidden>
      {[10, 15, 20].map((y, i) => (
        <rect
          key={y}
          x="6"
          y={y}
          width={18 - i * 4}
          height="3"
          rx="0.4"
          fill="currentColor"
          className="origin-left [animation:draw-bar_1.6s_cubic-bezier(0.16,1,0.3,1)_infinite_alternate]"
          style={{ animationDelay: `${i * 0.2}s` }}
        />
      ))}
    </svg>
  );
}
function IconGauge() {
  return (
    <svg viewBox="0 0 32 32" className="h-8 w-8 text-paper/70" aria-hidden>
      <path
        d="M6 22a10 10 0 0 1 20 0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        opacity="0.25"
      />
      <path
        d="M6 22a10 10 0 0 1 20 0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeDasharray="42"
        strokeDashoffset="22"
        strokeLinecap="round"
        className="[animation:gauge_2.4s_ease-out_both]"
      />
    </svg>
  );
}

const stats: { k: string; l: string; icon: ReactNode }[] = [
  { k: "11×", l: "Faster time-to-PR", icon: <IconRing /> },
  { k: "64%", l: "Less context switching", icon: <IconEq /> },
  { k: "80%", l: "Less time writing glue", icon: <IconBars /> },
  { k: "3.4h", l: "Saved per engineer / week", icon: <IconGauge /> },
];

export function Stats() {
  return (
    <section className="border-t border-white/[0.08] py-20 sm:py-28">
      <Pad>
        <Reveal>
          <h2 className="max-w-xl text-3xl leading-[1.12] font-medium tracking-[-0.035em] sm:text-4xl">
            Your team already has the talent. Giroud gives you the hours back.
          </h2>
        </Reveal>
        <div className="mt-16 grid grid-cols-2 gap-x-8 gap-y-12 lg:grid-cols-4">
          {stats.map((s, i) => (
            <Reveal key={s.l} delay={i * 90}>
              <div>
                <div className="mb-5 h-8">{s.icon}</div>
                <div className="text-4xl font-medium tracking-[-0.04em] text-paper sm:text-5xl">
                  {s.k}
                </div>
                <div className="mt-2 text-[13.5px] text-fog">{s.l}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </Pad>
    </section>
  );
}

const tiers = [
  {
    name: "Solo",
    price: "0",
    note: "Free forever",
    cta: "Start free",
    featured: false,
    items: ["1 active project", "50 runs / month", "Forge + Ask", "Community support"],
  },
  {
    name: "Studio",
    price: "29",
    note: "per builder / mo",
    cta: "Start 14-day trial",
    featured: true,
    items: [
      "Unlimited projects",
      "Pulse monitoring",
      "Private repos",
      "Priority runs",
      "Email support",
    ],
  },
  {
    name: "Lab",
    price: "79",
    note: "per builder / mo",
    cta: "Talk to us",
    featured: false,
    items: [
      "SSO / SAML",
      "Audit logs",
      "Custom models",
      "Dedicated space",
      "Slack channel",
    ],
  },
];

export function Pricing() {
  const [yearly, setYearly] = useState(true);
  return (
    <section id="pricing" className="scroll-mt-20 border-t border-white/[0.08] py-20 sm:py-28">
      <Pad>
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <Reveal>
            <p className="text-[13px] text-fog">Pricing</p>
            <h2 className="mt-3 max-w-md text-3xl font-medium tracking-[-0.035em] sm:text-4xl">
              Start free. Upgrade when the grass looks good.
            </h2>
          </Reveal>
          <Reveal delay={80}>
            <div className="flex items-center gap-3 text-[13px]">
              <span className={yearly ? "text-fog" : "text-paper"}>Monthly</span>
              <button
                role="switch"
                aria-checked={yearly}
                aria-label="Annual billing"
                onClick={() => setYearly((v) => !v)}
                className={cn(
                  "relative h-6 w-11 rounded-full border border-white/15",
                  yearly && "bg-paper/15",
                )}
              >
                <span
                  className={cn(
                    "absolute top-0.5 h-4 w-4 rounded-full bg-paper transition-all duration-300",
                    yearly ? "left-[22px]" : "left-0.5",
                  )}
                />
              </button>
              <span className={yearly ? "text-paper" : "text-fog"}>
                Annual <span className="text-fog">−20%</span>
              </span>
            </div>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-4 lg:grid-cols-3">
          {tiers.map((t, i) => {
            const price =
              t.price === "0"
                ? "0"
                : yearly
                  ? Math.round(Number(t.price) * 0.8)
                  : t.price;
            return (
              <Reveal key={t.name} delay={i * 90}>
                <div
                  className={cn(
                    "flex h-full flex-col rounded-2xl border p-7",
                    t.featured
                      ? "border-white/20 bg-white/[0.04]"
                      : "border-white/[0.08] bg-transparent",
                  )}
                >
                  <div className="flex items-baseline justify-between">
                    <h3 className="text-[17px] text-paper">{t.name}</h3>
                    <span className="text-[12px] text-fog">{t.note}</span>
                  </div>
                  <div className="mt-6 flex items-end gap-1">
                    <span className="text-5xl font-medium tracking-[-0.04em]">${price}</span>
                    <span className="mb-1.5 text-[13px] text-fog">/ mo</span>
                  </div>
                  <Button
                    href="#cta"
                    variant={t.featured ? "solid" : "ghost"}
                    className="mt-7 w-full"
                  >
                    {t.cta}
                  </Button>
                  <ul className="mt-8 space-y-3">
                    {t.items.map((it) => (
                      <li key={it} className="flex items-center gap-2.5 text-[13.5px] text-mist">
                        <Ico.Check className="h-3.5 w-3.5 text-fog" />
                        {it}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            );
          })}
        </div>
      </Pad>
    </section>
  );
}

const faqs = [
  {
    q: "What kind of projects can Giroud actually take?",
    a: "The complicated ones. Multi-service refactors, migrations, features that touch five repos. If it needs a staff engineer and a quiet week, it's a Giroud job.",
  },
  {
    q: "Can it run more than one project at a time?",
    a: "Yes. Studio and Lab run multiple jobs in parallel. Pulse watches all of them and only pings you when something actually needs a human.",
  },
  {
    q: "Does it train on our private code?",
    a: "No. Your repo is never used for training. Context is scoped, ephemeral, and discarded after the run. Lab plans can keep models fully in-region.",
  },
  {
    q: "What tools does Giroud integrate with?",
    a: "GitHub, GitLab, Linear, Jira, Figma, Vercel, AWS, Slack, and anything with an API. Keep your CI. Giroud opens PRs like a teammate.",
  },
];

export function FAQ() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section id="faq" className="scroll-mt-20 border-t border-white/[0.08] py-20 sm:py-28">
      <Pad>
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <Reveal>
            <h2 className="text-3xl font-medium tracking-[-0.035em] sm:text-[2.5rem]">
              Frequently Asked Questions
            </h2>
            <p className="mt-4 max-w-sm text-[14.5px] text-fog">
              Want to learn more about us? Read the blog — then go outside.
            </p>
          </Reveal>
          <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {faqs.map((f, i) => {
              const on = open === i;
              return (
                <div key={f.q}>
                  <button
                    onClick={() => setOpen(on ? null : i)}
                    aria-expanded={on}
                    className="group flex w-full items-center justify-between gap-6 py-6 text-left"
                  >
                    <span
                      data-text={f.q}
                      className="chroma-hover text-[15px] text-paper"
                    >
                      {f.q}
                    </span>
                    <span className="shrink-0 text-[16px] tracking-[0.2em] text-fog/70 transition-transform duration-300 group-hover:text-paper">
                      {on ? "—" : "···"}
                    </span>
                  </button>
                  <div
                    className="overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                    style={{ maxHeight: on ? 200 : 0, opacity: on ? 1 : 0 }}
                  >
                    <p className="pb-6 pr-12 text-[14px] leading-relaxed text-fog">{f.a}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Pad>
    </section>
  );
}

export function CTA() {
  return (
    <section
      id="cta"
      className="relative scroll-mt-20 overflow-hidden border-t border-white/[0.08]"
    >
      <div className="relative min-h-[520px] sm:min-h-[640px] lg:min-h-[720px]">
        <Particles
          mode="burst"
          density={1.15}
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
        <div className="relative z-10 flex min-h-[520px] flex-col items-center justify-center px-5 text-center sm:min-h-[640px] lg:min-h-[720px]">
          <h2 className="max-w-xl text-balance text-[2.35rem] leading-[1.08] font-medium tracking-[-0.045em] text-paper sm:text-5xl lg:text-[3.4rem]">
            Go touch grass.
            <br />
            We’ll do the work.
          </h2>
          <Button href="#cta" className="mt-8 h-11 px-5">
            Get started
          </Button>
        </div>
      </div>
    </section>
  );
}

const cols = [
  {
    l: [
      { n: "Forge", h: "#forge" },
      { n: "Ask", h: "#ask" },
      { n: "Pulse", h: "#pulse" },
    ],
  },
  {
    l: [
      { n: "Pricing", h: "#pricing" },
      { n: "About", h: "#faq" },
      { n: "Careers", h: "#" },
      { n: "Blog", h: "#" },
    ],
  },
  {
    l: [
      { n: "Integrations", h: "#" },
      { n: "Changelog", h: "#" },
      { n: "Developer docs", h: "#" },
      { n: "Help Center", h: "#" },
    ],
  },
  {
    l: [
      { n: "X ↗", h: "#" },
      { n: "LinkedIn ↗", h: "#" },
      { n: "GitHub ↗", h: "#" },
    ],
  },
];

export function Footer() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  return (
    <footer id="footer" className="relative overflow-hidden border-t border-white/[0.08] pt-14 pb-8">
      <Pad>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {cols.map((c, i) => (
            <ul key={i} className="space-y-2.5">
              {c.l.map((x) => (
                <li key={x.n}>
                  <a
                    href={x.h}
                    className="text-[13.5px] text-mist transition-colors hover:text-paper"
                  >
                    {x.n}
                  </a>
                </li>
              ))}
            </ul>
          ))}
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-6 border-t border-white/[0.08] pt-6 lg:flex-row lg:items-center">
          <div className="inline-flex items-center gap-3 rounded-full border border-white/[0.08] px-3 py-1.5 text-[12px] text-fog">
            <LiveDot />
            All systems operational
            <span className="text-white/20">|</span>
            <span className="tracking-wide">99.98% UPTIME</span>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (email.trim()) setSent(true);
            }}
            className="flex w-full flex-col items-start gap-3 sm:flex-row sm:items-center lg:w-auto"
          >
            <span className="text-[12.5px] text-fog">
              {sent ? "You're on the list." : "Updates on new features and releases."}
            </span>
            {!sent && (
              <>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.dev"
                  aria-label="Email"
                  className="h-9 w-full rounded-full border border-white/12 bg-transparent px-4 text-[13px] text-paper outline-none placeholder:text-fog/70 focus:border-white/30 sm:w-56"
                />
                <Button className="h-9 px-4 text-[13px]">Subscribe</Button>
              </>
            )}
          </form>
        </div>
      </Pad>

      <div
        aria-hidden
        className="pointer-events-none mt-10 select-none px-2 text-center text-[18vw] leading-[0.8] font-medium tracking-[-0.06em] text-white/[0.045] sm:text-[16vw] lg:text-[13.5vw]"
      >
        Giroud
      </div>

      <Pad>
        <div className="mt-6 flex flex-col items-start justify-between gap-2 text-[12px] text-fog sm:flex-row sm:items-center">
          <span>© {new Date().getFullYear()} Giroud. All rights reserved.</span>
          <span className="flex gap-4">
            <a href="#" className="hover:text-paper">
              Terms and Conditions
            </a>
            <span className="text-white/20">/</span>
            <a href="#" className="hover:text-paper">
              Privacy Policy
            </a>
          </span>
        </div>
      </Pad>
    </footer>
  );
}
