import { AnimatePresence, motion } from "motion/react";
import { useState, type ComponentType } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { Mark } from "@/components/ui/Brand";
import { cx } from "@/lib/cx";
import { EASE, useRest } from "@/lib/motion";
import { CreateView } from "./CreateView";
import { GoView } from "./GoView";
import { ThinkView } from "./ThinkView";

const MODES: { id: string; phrase: string; text: string; file: string; View: ComponentType }[] = [
  { id: "think", phrase: "Think deeper.", text: "See what a decision is standing on. Take a support away and watch whether the conclusion still holds.", file: "Second workshop", View: ThinkView },
  { id: "create", phrase: "Create freely.", text: "Shape a draft by feel. Move the tone and the length, and keep the sentence you liked.", file: "Exhibition letter", View: CreateView },
  { id: "go", phrase: "Go further.", text: "Hand over an afternoon of work. Look back through every step, and answer only what needs you.", file: "Museum exhibit plan", View: GoView },
];

export function Showcase() {
  const [index, setIndex] = useState(0);
  const rest = useRest<HTMLDivElement>();
  const { View, file, id } = MODES[index];

  return (
    <section id="product" aria-labelledby="product-title" className="section-y border-t border-[#1c1c1c]">
      <h2 id="product-title" className="sr-only">Think deeper. Create freely. Go further.</h2>
      <div className="wrap grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <Reveal className="flex flex-col">
          <div
            role="tablist"
            aria-label="Product views"
            aria-orientation="vertical"
            className="border-b border-line lg:flex lg:flex-1 lg:flex-col"
            onKeyDown={(event) => {
              const by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
              if (!by) return;
              event.preventDefault();
              const next = (index + by + MODES.length) % MODES.length;
              setIndex(next);
              document.getElementById(`tab-${MODES[next].id}`)?.focus();
            }}
          >
            {MODES.map((mode, i) => {
              const on = i === index;
              return (
                <button
                  key={mode.id}
                  type="button"
                  role="tab"
                  id={`tab-${mode.id}`}
                  aria-selected={on}
                  aria-controls="product-view"
                  tabIndex={on ? 0 : -1}
                  onClick={() => setIndex(i)}
                  className={cx("group/t relative flex w-full flex-col border-t border-line py-4 text-left transition-[flex-grow] duration-700 ease-sage lg:basis-0", on ? "lg:grow-[1.5]" : "lg:grow")}
                >
                  {on && <motion.span layoutId="mode-line" className="absolute inset-x-0 -top-px h-px bg-ink" transition={{ duration: 0.6, ease: EASE }} />}
                  <span className={cx("block text-h2 font-medium transition-colors duration-300", on ? "text-ink" : "text-faint group-hover/t:text-[#b5b5b5]")}>{mode.phrase}</span>
                  <span className={cx("grid transition-[grid-template-rows,opacity] duration-500 ease-sage", on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
                    <span className="overflow-hidden"><span className="block max-w-[40ch] pt-2.5 pb-1 text-[0.9375rem] leading-[1.55] text-soft">{mode.text}</span></span>
                  </span>
                </button>
              );
            })}
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div ref={rest} className="relative rounded-lg border border-line bg-raised shadow-[0_40px_80px_-30px_#000]">
            <div className="flex h-12 items-center gap-2.5 border-b border-line px-4 text-[0.8125rem]">
              <Mark className="size-4 text-soft" />
              <span className="font-medium">{file}</span>
              <span className="label ml-auto rounded-sm border border-dashed border-line-strong px-2 py-1 text-soft">Simulated</span>
            </div>
            <div id="product-view" role="tabpanel" aria-labelledby={`tab-${id}`} className="grid min-h-[516px] overflow-hidden rounded-b-[9px] sm:h-[516px]">
              <AnimatePresence initial={false} mode="popLayout">
                <motion.div
                  key={id}
                  className="relative z-1 col-start-1 row-start-1 min-w-0"
                  initial={{ opacity: 0, filter: "blur(10px)", y: 14 }}
                  animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
                  exit={{ opacity: 0, zIndex: 0, pointerEvents: "none", filter: "blur(8px)", transition: { duration: 0.22 } }}
                  transition={{ duration: 0.7, ease: EASE }}
                >
                  <View />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
