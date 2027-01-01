import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { useMotionState } from "@/lib/motion";

const STATEMENT = "A good tool for thought leaves you thinking. Sage imagines software that shows its reasoning, admits its doubts and hands the decision back.".split(" ");
const FACTS = [
  ["What it is", "A fictional company, designed as a portfolio concept."],
  ["What is real", "The interface, the motion and the code behind them."],
  ["What is simulated", "Every answer, source, test and task on this page."],
];

export function About() {
  const ref = useRef<HTMLParagraphElement>(null);
  const { calm } = useMotionState();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.92", "end 0.58"] });
  return (
    <section id="about" aria-labelledby="about-title" className="section-y border-t border-[#1c1c1c]">
      <div className="wrap">
        <h2 id="about-title" className="sr-only">About Sage</h2>
        <p ref={ref} className="max-w-[24ch] text-[clamp(1.75rem,4.5vw,3.5rem)] leading-[1.08] font-medium tracking-[-0.045em] sm:max-w-[27ch]">
          {STATEMENT.map((word, i) => <Word key={i} progress={scrollYProgress} at={i / STATEMENT.length} still={calm}>{word}</Word>)}
        </p>
        <Reveal className="mt-[clamp(36px,5vw,64px)]">
          <dl className="grid gap-x-10 md:grid-cols-3">
            {FACTS.map(([term, text]) => (
              <div key={term} className="border-t border-line-strong pt-4 pb-5">
                <dt className="text-[0.9375rem] font-medium">{term}</dt>
                <dd className="mt-1 max-w-[34ch] text-[0.9375rem] leading-[1.55] text-soft">{text}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}

function Word({ progress, at, still, children }: { progress: MotionValue<number>; at: number; still: boolean; children: string }) {
  const opacity = useTransform(progress, [at, Math.min(1, at + 0.12)], [0.3, 1]);
  return <><motion.span style={{ opacity: still ? 1 : opacity }}>{children}</motion.span>{" "}</>;
}
