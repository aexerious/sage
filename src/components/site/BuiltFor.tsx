import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { BuiltForHorizon } from "@/components/site/BuiltForHorizon";
import { FlipWords } from "@/components/ui/FlipWords";
import { Reveal } from "@/components/ui/Reveal";
import { cx } from "@/lib/cx";
import { EASE, useMotionState } from "@/lib/motion";

const HOLD = 2900;
const PEOPLE = [
  { word: "Thinkers.", name: "Thinkers", line: "Lay an argument out flat, find the weak joint, and decide whether it still holds." },
  { word: "Creators.", name: "Creators", line: "Move from a loose fragment to a first draft without losing what made it interesting." },
  { word: "Developers.", name: "Developers", line: "Describe the change, read the reasoning, and keep the final say over every line." },
  { word: "Researchers.", name: "Researchers", line: "Follow a question across many sources, and see where they quietly disagree." },
  { word: "The curious.", name: "The curious", line: "Ask the question you have been carrying around. Then ask the one underneath it." },
];
const WORDS = PEOPLE.map(({ word }) => word);

export function BuiltFor() {
  const [index, setIndex] = useState(0);
  const { calm } = useMotionState();
  return (
    <section aria-labelledby="built-title" className="section-y relative isolate">
      <BuiltForHorizon />
      <div className="wrap grid items-end gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
        <Reveal>
          <h2 id="built-title" className="text-[clamp(2.75rem,8.6vw,6.25rem)] leading-[0.98] tracking-[-0.055em]">
            <span className="sr-only">Built for thinkers, creators, developers, researchers and the curious.</span>
            <span aria-hidden="true" className="block text-faint">Built for</span>
            <FlipWords words={WORDS} index={index} onIndex={setIndex} hold={HOLD} />
          </h2>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="grid min-h-[78px]">
            <AnimatePresence initial={false}>
              <motion.p
                key={index}
                className="col-start-1 row-start-1 max-w-[42ch] text-[1rem] text-soft"
                initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.6, ease: EASE, delay: 0.16 } }}
                exit={{ opacity: 0, y: -8, filter: "blur(6px)", transition: { duration: 0.25 } }}
              >
                {PEOPLE[index].line}
              </motion.p>
            </AnimatePresence>
          </div>
          <div role="group" aria-label="Who Sage is built for" className="mt-3 grid grid-cols-5 gap-1.5">
            {PEOPLE.map(({ name }, i) => (
              <button key={name} type="button" aria-label={name} aria-pressed={i === index} onClick={() => setIndex(i)} className="group/p flex h-9 items-center">
                <span className={cx("relative h-0.5 w-full overflow-hidden transition-colors", i === index && calm ? "bg-ink" : "bg-line-strong group-hover/p:bg-faint")}>
                  {i === index && !calm && <span key={index} className="absolute inset-0 origin-left bg-ink" style={{ animation: `fill ${HOLD}ms linear both` }} />}
                </span>
              </button>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
