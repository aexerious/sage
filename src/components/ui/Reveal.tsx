import { motion, type HTMLMotionProps } from "motion/react";
import { Fragment } from "react";
import { EASE, useMotionState } from "@/lib/motion";

/** The tall top margin counts anything already scrolled past as seen, so a jump link never leaves a gap */
const seen = { once: true, margin: "100000px 0px -6% 0px" } as const;

/** Blur-to-focus entrance */
export function Reveal({ delay = 0, y = 16, ...rest }: HTMLMotionProps<"div"> & { delay?: number; y?: number }) {
  const { calm } = useMotionState();
  return (
    <motion.div
      key={calm ? "calm" : "moving"}
      initial={calm ? false : { opacity: 0, y, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      {...(calm && { animate: { opacity: 1, y: 0, filter: "blur(0px)" } })}
      viewport={seen}
      transition={{ duration: 0.8, ease: EASE, delay }}
      {...rest}
    />
  );
}

/** Each word rises out of its own mask. Lines break where the browser likes, or at "\n". */
export function TextReveal({ text, delay = 0, stagger = 0.08, className, immediate = false }: { text: string; delay?: number; stagger?: number; className?: string; immediate?: boolean }) {
  const show = { y: "0%", opacity: 1, filter: "blur(0px)" };
  const { calm } = useMotionState();
  let order = 0;
  if (calm) return <span className={className}>{text.split("\n").map((line, l) => <Fragment key={l}>{l > 0 && <>{" "}<br /></>}{line}</Fragment>)}</span>;
  return (
    <motion.span
      className={className}
      initial="hidden"
      {...(immediate ? { animate: "show" } : { whileInView: "show", viewport: seen })}
    >
      {text.split("\n").map((line, l) => (
        <Fragment key={l}>
          {l > 0 && <>{" "}<br /></>}
          {line.split(" ").map((word, w) => (
            <Fragment key={w}>
              {w > 0 && " "}
              <span className="-mx-[0.08em] -my-[0.16em] inline-block overflow-clip px-[0.08em] py-[0.16em] align-bottom">
                <motion.span
                  className="inline-block will-change-transform"
                  variants={{ hidden: { y: "70%", opacity: 0, filter: "blur(10px)" }, show }}
                  transition={{ duration: 0.85, ease: EASE, delay: delay + stagger * order++ }}
                >
                  {word}
                </motion.span>
              </span>
            </Fragment>
          ))}
        </Fragment>
      ))}
    </motion.span>
  );
}
