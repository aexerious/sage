import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "@/lib/cx";

const base =
  "group/btn inline-flex items-center justify-center gap-2 rounded-md font-medium whitespace-nowrap transition-[background-color,border-color,color,scale] duration-220 active:scale-[0.98]";
const looks = {
  primary: "bg-white text-void hover:bg-[#dcdcdc]",
  quiet: "border border-line-strong bg-void/60 text-ink hover:border-[#6a6a6a] hover:bg-surface",
};
const sizes = { sm: "h-9 px-3.5 text-[0.8125rem]", md: "h-11 px-5 text-[0.9375rem]" };

interface Look { look?: keyof typeof looks; size?: keyof typeof sizes; children: ReactNode }

export function ButtonLink({ look = "primary", size = "md", className, ...rest }: Look & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a {...rest} className={cx(base, looks[look], sizes[size], className)} />;
}

export function Button({ look = "primary", size = "md", className, ...rest }: Look & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" {...rest} className={cx(base, looks[look], sizes[size], className)} />;
}
