import { cn } from "../utils/cn";

export function GiroudMark({
  size = 18,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 28 28"
      width={size}
      height={size}
      aria-hidden
      className={cn("shrink-0 text-paper", className)}
    >
      <path
        d="M20.5 8.2A9 9 0 1 0 22 15"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M14.4 14.4h7.3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M14 2.4c2.3 2 3.5 4.2 3.5 6.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M14 2.4c-1.7 2.2-2.6 4.3-2.6 6.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.5"
      />
    </svg>
  );
}

export default function Giroud({
  className,
  size = 18,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <GiroudMark size={size} />
      <span className="text-[15px] font-medium tracking-[-0.03em]">Giroud</span>
    </span>
  );
}
