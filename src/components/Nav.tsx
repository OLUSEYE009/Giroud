import { useEffect, useState } from "react";
import { Button, Ico, Pad } from "./primitives";
import GiroudLogo from "./Logo";
import { cn } from "../utils/cn";

const featureLinks = [
  { l: "Forge", d: "Reads the whole project", h: "#forge" },
  { l: "Ask", d: "Talk. It builds.", h: "#ask" },
  { l: "Pulse", d: "Watches and ships", h: "#pulse" },
];
const resourceLinks = [
  { l: "Docs", h: "#faq" },
  { l: "Changelog", h: "#cta" },
  { l: "Status", h: "#footer" },
];

function Drop({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="group relative">
      <button className="inline-flex items-center gap-1 px-3 py-2 text-[13.5px] text-fog transition-colors hover:text-paper">
        {label}
        <Ico.Chevron className="h-3 w-3 opacity-60 transition-transform duration-300 group-hover:rotate-180" />
      </button>
      <div className="invisible absolute left-0 top-full z-40 min-w-[220px] translate-y-1 pt-2 opacity-0 transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
        <div className="rounded-xl border border-white/10 bg-[#141414] p-1.5 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)]">
          {children}
        </div>
      </div>
    </div>
  );
}

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-colors duration-500",
        scrolled
          ? "border-white/[0.08] bg-void/80 backdrop-blur-xl"
          : "border-white/[0.08] bg-void/40 backdrop-blur-md",
      )}
    >
      <Pad>
        <nav className="flex h-[58px] items-center justify-between gap-6">
          <a href="#top" aria-label="Giroud home" className="shrink-0">
            <GiroudLogo />
          </a>

          <div className="hidden items-center md:flex">
            <Drop label="Features">
              {featureLinks.map((f) => (
                <a
                  key={f.l}
                  href={f.h}
                  className="block rounded-lg px-3 py-2.5 transition-colors hover:bg-white/[0.05]"
                >
                  <div className="text-[13.5px] text-paper">{f.l}</div>
                  <div className="text-[12px] text-fog">{f.d}</div>
                </a>
              ))}
            </Drop>
            <Drop label="Resources">
              {resourceLinks.map((f) => (
                <a
                  key={f.l}
                  href={f.h}
                  className="block rounded-lg px-3 py-2.5 text-[13.5px] text-mist transition-colors hover:bg-white/[0.05] hover:text-paper"
                >
                  {f.l}
                </a>
              ))}
            </Drop>
            <a
              href="#pricing"
              className="px-3 py-2 text-[13.5px] text-fog transition-colors hover:text-paper"
            >
              Pricing
            </a>
            <a
              href="#faq"
              className="px-3 py-2 text-[13.5px] text-fog transition-colors hover:text-paper"
            >
              About
            </a>
          </div>

          <div className="flex items-center gap-2">
            <Button href="#cta" className="hidden h-8 px-3.5 text-[13px] sm:inline-flex">
              Get started
            </Button>
            <button
              aria-label="Menu"
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-paper md:hidden"
            >
              {open ? <Ico.Close className="h-4 w-4" /> : <Ico.Menu className="h-4 w-4" />}
            </button>
          </div>
        </nav>
      </Pad>

      <div
        className={cn(
          "overflow-hidden border-t border-white/[0.08] bg-void transition-[max-height] duration-500 md:hidden",
          open ? "max-h-[420px]" : "max-h-0",
        )}
      >
        <Pad className="flex flex-col gap-1 py-4">
          {[...featureLinks, { l: "Pricing", h: "#pricing", d: "" }, { l: "FAQ", h: "#faq", d: "" }].map(
            (l) => (
              <a
                key={l.l}
                href={l.h}
                onClick={() => setOpen(false)}
                className="rounded-lg px-2 py-2.5 text-[15px] text-mist hover:text-paper"
              >
                {l.l}
              </a>
            ),
          )}
          <Button href="#cta" className="mt-2" onClick={() => setOpen(false)}>
            Get started
          </Button>
        </Pad>
      </div>
    </header>
  );
}
