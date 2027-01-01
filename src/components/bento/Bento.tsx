import { useRef, type PointerEvent, type ReactNode } from "react";
import { Reveal, TextReveal } from "@/components/ui/Reveal";
import { cx } from "@/lib/cx";
import { useRest } from "@/lib/motion";
import { AutomationCard } from "./AutomationCard";
import { CodingCard } from "./CodingCard";
import { CreativeCard } from "./CreativeCard";
import { EcosystemCard } from "./EcosystemCard";
import { GlobeCard } from "./GlobeCard";
import { ReasoningCard } from "./ReasoningCard";

/** Shell shared by all six cards: a hairline that catches the pointer's light, and nothing else */
export function Card({ area, delay = 0, labelledBy, children, className }: { area: string; delay?: number; labelledBy: string; children: ReactNode; className?: string }) {
  const rest = useRest<HTMLElement>();
  return (
    <Reveal delay={delay} className={cx("min-w-0", area)}>
      <article ref={rest} aria-labelledby={labelledBy} className="lit relative h-full rounded-lg border border-line bg-raised">
        <div className={cx("relative z-1 h-full overflow-hidden rounded-[9px]", className)}>{children}</div>
      </article>
    </Reveal>
  );
}

export function CardText({ id, title, children, className }: { id: string; title: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <h3 id={id} className="text-h3">{title}</h3>
      <p className="mt-2 max-w-[46ch] text-[0.9375rem] leading-[1.55] text-soft">{children}</p>
    </div>
  );
}

export function Bento() {
  const grid = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  // One light for the whole grid, so neighbouring borders catch it too
  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || frame.current) return;
    const { clientX, clientY } = event;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const cards = [...(grid.current?.querySelectorAll<HTMLElement>(".lit") ?? [])];
      const boxes = cards.map((card) => card.getBoundingClientRect());
      cards.forEach((card, i) => {
        card.style.setProperty("--mx", `${clientX - boxes[i].left}px`);
        card.style.setProperty("--my", `${clientY - boxes[i].top}px`);
      });
    });
    grid.current?.classList.add("is-lighting");
  };

  return (
    <section id="capabilities" aria-labelledby="capabilities-title" className="section-y border-t border-[#1c1c1c]">
      <div className="wrap">
        <div className="mb-[clamp(28px,4vw,48px)] grid items-end gap-x-12 gap-y-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <h2 id="capabilities-title" className="text-h2"><TextReveal text={"Six ways to work\na problem through."} /></h2>
          <Reveal delay={0.12}>
            <p className="max-w-[48ch] text-soft lg:ml-auto">Each card below is a small working piece of the product. Turn up the depth, pull out a source, approve a step, spin the world.</p>
          </Reveal>
        </div>

        <div ref={grid} onPointerMove={onMove} onPointerLeave={() => grid.current?.classList.remove("is-lighting")} className="grid gap-3.5 lg:grid-cols-12">
          <ReasoningCard />
          <EcosystemCard />
          <GlobeCard />
          <CodingCard />
          <AutomationCard />
          <CreativeCard />
        </div>
      </div>
    </section>
  );
}
