import { useCallback, useRef } from "react";
import { motion } from "motion/react";
import { EASE } from "@/lib/motion";
import { ButtonLink } from "@/components/ui/Button";
import { ArrowRight } from "@/components/ui/Icons";
import { TextReveal } from "@/components/ui/Reveal";
import { Workspace } from "@/components/demo/Workspace";
import { HeroLaser } from "./HeroLaser";
import { NeedleField } from "./NeedleField";

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 14, filter: "blur(8px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  transition: { duration: 0.8, ease: EASE, delay },
});

export function Hero() {
  // The beam lands on the demo window itself, so it needs that element's edge and corners
  const surface = useRef<HTMLElement | null>(null);
  const demo = useCallback((node: HTMLDivElement | null) => { surface.current = (node?.firstElementChild?.firstElementChild ?? null) as HTMLElement | null; }, []);

  return (
    <section aria-labelledby="hero-title" className="relative isolate">
      <NeedleField className="absolute inset-x-0 top-0 -z-10 h-[620px] w-full [mask-image:linear-gradient(#000_35%,transparent_96%)]" />
      <HeroLaser surface={surface} />
      {/* Keeps the headline on clean black */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-[620px] bg-[radial-gradient(ellipse_58%_78%_at_18%_42%,#080808_35%,transparent)] max-md:bg-[linear-gradient(rgb(8_8_8/0.55),rgb(8_8_8/0.8))]" />

      <div className="wrap pt-[clamp(44px,6vw,76px)]">
        <div className="grid items-end gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,7.4fr)_minmax(0,4.6fr)]">
          <div>
            <motion.p {...rise(0.05)} className="label mb-5 text-soft">THE NEXT GENERATION OF INTELLIGENCE</motion.p>
            <h1 id="hero-title" className="text-h1">
              <TextReveal immediate delay={0.12} stagger={0.1} text={"Intelligence\nwith intention."} />
            </h1>
          </div>
          <div className="relative before:absolute before:-inset-y-6 before:inset-x-0 lg:before:-inset-x-8 before:-z-10 before:rounded-[48px] before:bg-void/85 before:blur-xl lg:pb-1.5">
            <motion.p {...rise(0.42)} className="max-w-[44ch] text-[1.0625rem] leading-[1.55] text-[#c4c4c4]">
              Meet Sage. An intelligent workspace designed to help you think deeper, solve complex problems and turn ideas into meaningful work.
            </motion.p>
            <motion.div {...rise(0.52)} className="mt-6 flex flex-wrap gap-2.5">
              <ButtonLink href="#demo">Try Sage</ButtonLink>
              <ButtonLink href="#capabilities" look="quiet">
                Explore capabilities <ArrowRight className="transition-transform duration-300 group-hover/btn:translate-x-0.5" />
              </ButtonLink>
            </motion.div>
          </div>
        </div>

        <motion.div
          id="demo"
          ref={demo}
          initial={{ opacity: 0, y: 36, filter: "blur(10px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.6 }}
          className="mt-[clamp(36px,4.6vw,60px)] scroll-mt-[88px]"
        >
          <Workspace />
        </motion.div>
      </div>
    </section>
  );
}
