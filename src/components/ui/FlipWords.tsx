import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import { useActive } from "@/lib/motion";

/**
 * shadcn / Aceternity "Flip Words", rebuilt so that every word shares one grid cell.
 * The longest word holds the space, so nothing around it ever moves.
 */
export function FlipWords({ words, index, onIndex, hold = 2800, className }: {
  words: readonly string[]; index: number; onIndex: (index: number) => void; hold?: number; className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const active = useActive(ref);
  const [previous, setPrevious] = useState(-1);
  const shown = useRef(index);

  useEffect(() => {
    if (shown.current === index) return;
    setPrevious(shown.current);
    shown.current = index;
    const timer = setTimeout(() => setPrevious(-1), 700);
    return () => clearTimeout(timer);
  }, [index]);

  useEffect(() => {
    if (!active) return;
    const timer = setTimeout(() => onIndex((index + 1) % words.length), hold);
    return () => clearTimeout(timer);
  }, [active, index, hold, words.length, onIndex]);

  return (
    <span ref={ref} aria-hidden="true" className={cx("inline-grid", className)}>
      {words.map((word, w) => {
        const current = w === index;
        const leaving = w === previous && !current;
        return (
          <span key={word} className={cx("col-start-1 row-start-1 justify-self-start whitespace-pre", current && "flip-entering", leaving && "flip-leaving", !current && !leaving && "invisible")}>
            {[...word].map((letter, i) => (
              <span key={i} className="flip-char silver -mx-[0.07em] -my-[0.14em] px-[0.07em] py-[0.14em]" style={{ ["--i" as string]: i }}>{letter}</span>
            ))}
          </span>
        );
      })}
    </span>
  );
}
