import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { cx } from "@/lib/cx";
import { EASE } from "@/lib/motion";

const SUPPORTS = [
  { text: "Demand keeps its current pace", without: "Extend the opening hours first. You would learn more, for less." },
  { text: "Two makers can start by spring", without: "Wait. A second space without makers adds cost, not output." },
  { text: "Rent stays inside the budget", without: "Share a space for one season, then decide with real numbers." },
];

/** An argument as a structure: the conclusion is a slab, and its assumptions are what hold it up */
export function ThinkView() {
  const [holds, setHolds] = useState([true, true, true]);
  const missing = holds.flatMap((on, i) => (on ? [] : [i]));
  const conclusion = missing.length === 0 ? "Open the second workshop in spring."
    : missing.length === 1 ? SUPPORTS[missing[0]].without
    : "Not yet. Too much of the case rests on things that may not hold.";

  // The slab leans toward whatever is missing
  const lean = (holds[0] ? 0 : -1) + (holds[2] ? 0 : 1);
  const rotate = missing.length === 3 ? 0 : lean * (missing.length > 1 ? 4.2 : 3);
  const drop = missing.length === 3 ? 96 : missing.length === 2 ? 16 : missing.length === 1 ? 7 : 0;

  return (
    <div className="flex h-full flex-col">
      <div className="relative flex-1 overflow-hidden px-5 pt-8 sm:px-10">
        <p className="text-[0.8125rem] text-quiet">Should we open a second workshop?</p>
        <div className="mt-8 sm:mt-12">
          <motion.div
            initial={false}
            animate={{ rotate, y: drop }}
            transition={{ type: "spring", stiffness: 120, damping: 15 }}
            className="relative z-1 flex min-h-[104px] items-center rounded-md bg-[linear-gradient(170deg,#fff,#cfcfcf)] px-5 py-4 text-[#0d0d0d] shadow-[0_22px_40px_-16px_#000] sm:px-7"
            aria-live="polite"
          >
            <AnimatePresence initial={false} mode="popLayout">
              <motion.p key={conclusion} className="text-[clamp(1.125rem,2.2vw,1.5rem)] leading-[1.25] font-medium tracking-[-0.03em]" initial={{ opacity: 0, filter: "blur(6px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} exit={{ opacity: 0, filter: "blur(6px)", transition: { duration: 0.15 } }} transition={{ duration: 0.5, ease: EASE }}>{conclusion}</motion.p>
            </AnimatePresence>
          </motion.div>
          <div aria-hidden="true" className="flex h-[132px] items-end justify-between px-[7%]">
            {holds.map((on, i) => (
              <div key={i} className="relative h-full w-[15%]">
                <span className="absolute inset-0 border-x border-dashed border-line-strong" />
                <motion.span
                  className="absolute inset-x-0 bottom-0 h-full origin-bottom bg-[repeating-linear-gradient(90deg,#2c2c2c_0_1px,transparent_1px_9px),linear-gradient(#3b3b3b,#1a1a1a)]"
                  initial={false}
                  animate={{ scaleY: on ? 1 : 0.06, opacity: on ? 1 : 0.6 }}
                  transition={{ type: "spring", stiffness: 150, damping: 20 }}
                />
              </div>
            ))}
          </div>
          <div className="h-px bg-line-strong" />
        </div>
      </div>

      <fieldset className="grid border-t border-line bg-[#0a0a0a] sm:grid-cols-3">
        <legend className="sr-only">Assumptions holding up the conclusion</legend>
        {SUPPORTS.map(({ text }, i) => (
          <label key={text} className="group/s flex cursor-pointer items-center gap-3 border-line px-5 py-3.5 transition-colors not-first-of-type:max-sm:border-t not-first-of-type:sm:border-l hover:bg-surface sm:items-start sm:py-4">
            <input type="checkbox" role="switch" checked={holds[i]} onChange={() => setHolds(holds.map((on, n) => (n === i ? !on : on)))} className="peer sr-only" />
            <span aria-hidden="true" className={cx("relative mt-0.5 h-[18px] w-[30px] shrink-0 rounded-full border transition-colors duration-300 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink", holds[i] ? "border-ink bg-ink" : "border-faint")}>
              <span className={cx("absolute top-[3px] left-[3px] size-2.5 rounded-full transition-[translate,background-color] duration-300 ease-sage", holds[i] ? "translate-x-3 bg-void" : "bg-soft")} />
            </span>
            <span className={cx("text-[0.875rem] leading-snug transition-colors", holds[i] ? "text-ink" : "text-quiet line-through decoration-faint")}>{text}</span>
          </label>
        ))}
      </fieldset>
    </div>
  );
}
