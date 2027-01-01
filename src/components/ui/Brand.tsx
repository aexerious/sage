import { cx } from "@/lib/cx";

/** The Offset: one circle, cut level and slid along the cut. The same shape from a second position. */
export function Mark({ className, thinking = false }: { className?: string; thinking?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={cx("shrink-0 overflow-visible", className)}>
      <path
        d="M1.5 11.2a8.5 8.5 0 0 1 17 0z"
        style={thinking ? { animation: "slide-a 0.9s cubic-bezier(0.65,0,0.35,1) infinite alternate", ["--slide" as string]: "4px" } : undefined}
      />
      <path
        d="M5.5 12.8a8.5 8.5 0 0 0 17 0z"
        style={thinking ? { animation: "slide-a 0.9s cubic-bezier(0.65,0,0.35,1) infinite alternate", ["--slide" as string]: "-4px" } : undefined}
      />
    </svg>
  );
}

/** Drawn lettering, built from the same circles as the mark */
export function Wordmark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 50 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className={cx("shrink-0", className)}>
      <path d="M9 7.1C8.5 5.2 7.1 4.1 5.1 4.1 2.9 4.1 1.4 5.4 1.4 7.3c0 4.5 7.9 2.4 7.9 7 0 2.2-1.7 3.6-4.1 3.6-2.3 0-3.9-1.2-4.3-3.3" />
      <circle cx="17.2" cy="13" r="4.9" />
      <path d="M22.1 7.2v11.7" />
      <circle cx="30.4" cy="13" r="4.9" />
      <path d="M35.3 7.2v10.9c0 2.8-1.9 4.7-4.9 4.7-2.2 0-3.8-.9-4.6-2.5" />
      <path d="M38.9 13.2h9.7a4.9 4.9 0 1 0-1.5 3.3" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-2", className)}>
      <Mark className="size-[22px]" />
      <Wordmark className="h-[22px] w-auto" />
    </span>
  );
}
