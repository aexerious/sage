import type { SVGProps } from "react";
import { cx } from "@/lib/cx";

const Icon = ({ className, children, ...rest }: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cx("size-4 shrink-0", className)} {...rest}>
    {children}
  </svg>
);
type P = SVGProps<SVGSVGElement>;

export const ArrowRight = (p: P) => <Icon {...p}><path d="M3 8h10M9 4l4 4-4 4" /></Icon>;
export const ArrowUp = (p: P) => <Icon {...p}><path d="M8 13V3M4 7l4-4 4 4" /></Icon>;
export const ArrowLeft = (p: P) => <Icon {...p}><path d="M13 8H3M7 4 3 8l4 4" /></Icon>;
export const Check = (p: P) => <Icon {...p}><path d="m3.5 8.5 3 3 6-7" /></Icon>;
export const Chevron = (p: P) => <Icon {...p}><path d="m4 6 4 4 4-4" /></Icon>;
export const Pause = (p: P) => <Icon {...p}><path d="M5.5 3.5v9M10.5 3.5v9" /></Icon>;
export const Play = (p: P) => <Icon {...p}><path d="m5 3.2 7.5 4.8L5 12.8z" /></Icon>;
export const Replay = (p: P) => <Icon {...p}><path d="M3 8a5 5 0 1 0 1.6-3.7L3 5.8M3 2.8v3h3" /></Icon>;
export const Skip = (p: P) => <Icon {...p}><path d="m3.5 3.5 6 4.5-6 4.5zM12.5 3.5v9" /></Icon>;
export const Plus = (p: P) => <Icon {...p}><path d="M8 3v10M3 8h10" /></Icon>;
export const Close = (p: P) => <Icon {...p}><path d="m4 4 8 8M12 4l-8 8" /></Icon>;
export const Doc = (p: P) => <Icon {...p}><path d="M4 2.5h5L12.5 6v7.5H4zM9 2.5V6h3.5M6 8.5h4M6 11h3" /></Icon>;
