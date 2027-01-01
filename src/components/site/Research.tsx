import { AnimatePresence, motion } from "motion/react";
import { useState, type ReactNode } from "react";
import { Reveal, TextReveal } from "@/components/ui/Reveal";
import { Segmented } from "@/components/ui/Segmented";
import { cx } from "@/lib/cx";
import { EASE } from "@/lib/motion";

const LEVELS = ["Everything", "Likely", "Established"] as const;
type Level = 0 | 1 | 2; // open, likely, established

const CLAIMS: { text: string; level: Level; basis: string }[] = [
  { level: 2, text: "Most land plants trade with fungi that live on their roots.", basis: "Observed directly, in many species, by many independent groups." },
  { level: 2, text: "A single fungus can connect the roots of neighboring trees.", basis: "Mapped in real forests by matching the genetics of fungus and root." },
  { level: 1, text: "Carbon seems to pass from tree to tree along those threads.", basis: "Measured in experiments. Some of it may travel through the soil instead." },
  { level: 0, text: "Trees might use the network to warn each other,", basis: "Suggested by greenhouse studies. Not yet shown in a wild forest." },
  { level: 0, text: "or even to favor their own seedlings.", basis: "An appealing idea with mixed evidence. Researchers still disagree." },
];
const NAMES = ["Open question", "Likely", "Established"];
const SHADES = ["#737373", "#b0b0b0", "#ffffff"];

export function Research() {
  const [filter, setFilter] = useState<(typeof LEVELS)[number]>("Everything");
  const [picked, setPicked] = useState(2);
  const floor = LEVELS.indexOf(filter);
  const claim = CLAIMS[picked];

  return (
    <section id="research" aria-labelledby="research-title" className="section-y border-t border-[#1c1c1c]">
      <div className="wrap">
        <div className="grid items-end gap-x-12 gap-y-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <h2 id="research-title" className="text-h2"><TextReveal text={"The brighter the claim,\nthe stronger the evidence."} /></h2>
          <Reveal delay={0.12}><p className="max-w-[48ch] text-soft lg:ml-auto">Our research starts with a plain question: how should software show what it does not know? Here, brightness is the answer.</p></Reveal>
        </div>

        <Reveal className="mt-[clamp(28px,4vw,48px)] grid border-y border-line lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
          <div className="py-7 lg:py-10 lg:pr-12">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[0.9375rem] text-soft">Do trees talk to each other?</p>
              <Segmented label="Show claims that are at least" options={LEVELS} value={filter} onChange={(value) => {
                setFilter(value);
                const least = LEVELS.indexOf(value);
                if (CLAIMS[picked].level < least) setPicked(CLAIMS.findIndex(({ level }) => level >= least));
              }} />
            </div>
            <p className="mt-6 text-[clamp(1.375rem,2.75vw,2.125rem)] leading-[1.3] font-medium tracking-[-0.035em]">
              {CLAIMS.map(({ text, level }, i) => {
                const hidden = level < floor;
                return (
                  <span key={text}>
                    <span
                      role="button"
                      tabIndex={hidden ? -1 : 0}
                      aria-pressed={picked === i}
                      aria-hidden={hidden}
                      onClick={() => !hidden && setPicked(i)}
                      onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setPicked(i); } }}
                      className={cx("rounded-sm box-decoration-clone underline decoration-1 underline-offset-[0.22em] transition-[color,filter,opacity,text-decoration-color] duration-500 ease-sage", picked === i && !hidden ? "decoration-current" : "decoration-transparent hover:decoration-[#565656]", hidden ? "opacity-20 blur-[5px]" : "cursor-pointer")}
                      style={{ color: SHADES[level] }}
                    >{text}</span>{" "}
                  </span>
                );
              })}
            </p>
          </div>
          <div className="border-line py-7 max-lg:border-t lg:border-l lg:py-10 lg:pl-10" aria-live="polite">
            <div className="flex items-end gap-1" aria-hidden="true">
              {[0, 1, 2].map((bar) => <motion.span key={bar} className="w-8" initial={false} animate={{ height: 10 + bar * 11, backgroundColor: bar <= claim.level ? SHADES[claim.level] : "#232323" }} transition={{ duration: 0.5, ease: EASE, delay: bar * 0.05 }} />)}
            </div>
            <div className="mt-5 grid min-h-[104px]">
              <AnimatePresence initial={false}>
                <motion.div key={picked} className="col-start-1 row-start-1" initial={{ opacity: 0, y: 8, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, filter: "blur(6px)", transition: { duration: 0.18 } }} transition={{ duration: 0.55, ease: EASE, delay: 0.1 }}>
                  <p className="text-h3 font-medium">{NAMES[claim.level]}</p>
                  <p className="mt-2 text-[0.9375rem] leading-[1.55] text-soft">{claim.basis}</p>
                </motion.div>
              </AnimatePresence>
            </div>
            <p className="mt-3 text-[0.8125rem] text-quiet">Select any sentence to see what it rests on.</p>
          </div>
        </Reveal>

        <div className="grid md:grid-cols-3">
          <Note title="Show the path" text="An answer should come with the route that led to it, including the turns that were not taken." delay={0}>
            <Draw d="M20 75h50c30 0 30-45 60-45h120M70 75c30 0 30 45 60 45h120M130 120c26 0 30-22 56-22h64" tone="#4a4a4a" />
            <Draw d="M20 75h230" tone="#f5f5f5" width={2} delay={0.5} />
            {[20, 70, 250].map((cx) => <circle key={cx} cx={cx} cy="75" r="4" fill="#f5f5f5" />)}
          </Note>
          <Note title="Keep the source close" text="A claim and the words it came from should never be more than one step apart." delay={0.08}>
            <Draw d="M34 30h92v90H34zM48 50h64M48 64h64M48 92h40" tone="#4a4a4a" />
            <Draw d="M48 78h52M100 78c40 0 36-24 76-24" tone="#f5f5f5" width={2} delay={0.5} />
            <Draw d="M176 36h64v36h-64z" tone="#a1a1a1" delay={0.3} />
            <circle cx="100" cy="78" r="3.5" fill="#f5f5f5" />
          </Note>
          <Note title="Know when to ask" text="Some choices belong to a person. Good software notices them, stops and hands them over." delay={0.16}>
            <path d="M81 72a48 48 0 0 1 96 0z" fill="#f5f5f5" />
            <path d="M105 78a48 48 0 0 0 96 0z" stroke="#a1a1a1" strokeWidth="1.5" strokeDasharray="4 4" style={{ animation: "march 1.8s linear infinite" }} />
            <Draw d="M20 75h230" tone="#4a4a4a" />
          </Note>
        </div>
      </div>
    </section>
  );
}

function Note({ title, text, delay, children }: { title: string; text: string; delay: number; children: ReactNode }) {
  return (
    <Reveal delay={delay} className="border-line py-7 max-md:border-b md:px-8 md:pb-0 md:first:pl-0 md:last:pr-0 md:not-first:border-l">
      <svg viewBox="0 0 270 150" fill="none" aria-hidden="true" className="w-full max-w-[270px]">{children}</svg>
      <h3 className="mt-4 text-h3">{title}</h3>
      <p className="mt-2 max-w-[38ch] text-[0.9375rem] leading-[1.55] text-soft">{text}</p>
    </Reveal>
  );
}

function Draw({ d, tone, width = 1.25, delay = 0 }: { d: string; tone: string; width?: number; delay?: number }) {
  return <motion.path d={d} stroke={tone} strokeWidth={width} initial={{ pathLength: 0, opacity: 0 }} whileInView={{ pathLength: 1, opacity: 1 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 1.5, ease: EASE, delay, opacity: { duration: 0.2, delay } }} />;
}
