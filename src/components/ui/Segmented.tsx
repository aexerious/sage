import { motion } from "motion/react";
import { useId } from "react";
import { cx } from "@/lib/cx";
import { EASE } from "@/lib/motion";

/** A small radio group with a marker that slides between options */
export function Segmented<T extends string>({ label, options, value, onChange, className }: {
  label: string; options: readonly T[]; value: T; onChange: (value: T) => void; className?: string;
}) {
  const id = useId();
  return (
    <div role="radiogroup" aria-label={label} className={cx("relative z-10 inline-flex rounded-md border border-line bg-void p-0.5", className)}>
      {options.map((option) => (
        <label key={option} className={cx("relative flex h-8 cursor-pointer items-center rounded-[5px] px-2.5 text-[0.8125rem] transition-colors has-focus-visible:outline-2 has-focus-visible:outline-ink sm:h-7", option === value ? "text-ink" : "text-quiet hover:text-ink")}>
          <input type="radio" name={id} className="sr-only" checked={option === value} onChange={() => onChange(option)} />
          {option === value && (
            <motion.span layoutId={id} className="absolute inset-0 rounded-[5px] bg-[#242424]" transition={{ duration: 0.35, ease: EASE }} />
          )}
          <span className="relative">{option}</span>
        </label>
      ))}
    </div>
  );
}
