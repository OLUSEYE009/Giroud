import {
  useEffect,
  useRef,
  useState,
  type ElementType,
  type ReactNode,
} from "react";
import { cn } from "../utils/cn";

export function Reveal({
  children,
  className,
  delay = 0,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: ElementType;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.14, rootMargin: "0px 0px -6% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      ref={ref as never}
      data-reveal=""
      data-visible={visible}
      style={{ transitionDelay: `${delay}ms` }}
      className={className}
    >
      {children}
    </Tag>
  );
}

export function Pad({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("px-5 sm:px-8 lg:px-12", className)}>{children}</div>
  );
}

export function Button({
  children,
  href = "#",
  className,
  variant = "solid",
  onClick,
}: {
  children: ReactNode;
  href?: string;
  className?: string;
  variant?: "solid" | "ghost" | "dark";
  onClick?: () => void;
}) {
  return (
    <a
      href={href}
      onClick={onClick}
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 rounded-full px-4 text-[13.5px] whitespace-nowrap transition-colors duration-300",
        variant === "solid" &&
          "bg-paper text-void hover:bg-white",
        variant === "ghost" &&
          "border border-white/12 bg-transparent text-paper hover:border-white/28 hover:bg-white/[0.04]",
        variant === "dark" &&
          "border border-white/10 bg-white/[0.04] text-paper hover:bg-white/[0.08]",
        className,
      )}
    >
      {children}
    </a>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg
        viewBox="0 0 22 22"
        className="h-[18px] w-[18px] text-paper"
        fill="none"
        aria-hidden
      >
        <path
          d="M11 2.2 12.6 8.4 19 11 12.6 13.6 11 19.8 9.4 13.6 3 11 9.4 8.4Z"
          fill="currentColor"
        />
      </svg>
      <span className="text-[15px] font-medium tracking-[-0.03em]">Giroud</span>
    </span>
  );
}

export function LiveDot({ className }: { className?: string }) {
  return (
    <span className={cn("relative inline-flex h-1.5 w-1.5", className)}>
      <span className="absolute inset-0 rounded-full bg-live/70 [animation:pulse-dot_2.2s_ease-out_infinite]" />
      <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-live" />
    </span>
  );
}

export const Ico = {
  Arrow: (p: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className={p.className}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  ),
  Plus: (p: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" className={p.className}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  ),
  Chevron: (p: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" className={p.className}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  ),
  Mic: (p: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className={p.className}>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
    </svg>
  ),
  Close: (p: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" className={p.className}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  ),
  Menu: (p: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" className={p.className}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  ),
  Check: (p: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" className={p.className}>
      <path d="m4.5 12.5 5 5 10-11" />
    </svg>
  ),
};
