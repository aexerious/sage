import { motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useRef } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { ArrowRight } from "@/components/ui/Icons";
import { Reveal, TextReveal } from "@/components/ui/Reveal";
import { useMotionState, useRest } from "@/lib/motion";

const CUT = 330; // the level both halves are cut along
const TOP = 700;
const BOTTOM = 850;
const RINGS = Array.from({ length: 13 }, (_, i) => 430 - i * 32);

const dome = (r: number) => `M${TOP - r} ${CUT}a${r} ${r} 0 0 1 ${2 * r} 0z`;
const bowl = (r: number) => `M${BOTTOM - r} ${CUT}a${r} ${r} 0 0 0 ${2 * r} 0z`;
const gray = (value: number) => `rgb(${value} ${value} ${value})`;

/** The Offset at full size: stepped like cut stone, sliding a few pixels along its own cut */
function Contours() {
  const { calm } = useMotionState();
  const svg = useRef<SVGSVGElement>(null);
  const targetX = useMotionValue(640);
  const targetY = useMotionValue(170);
  const x = useSpring(targetX, { stiffness: 40, damping: 18 });
  const y = useSpring(targetY, { stiffness: 40, damping: 18 });

  useEffect(() => {
    const section = svg.current?.closest("section");
    if (!section || calm) return;
    const onMove = (event: PointerEvent) => {
      const matrix = svg.current?.getScreenCTM();
      if (!matrix || event.pointerType !== "mouse") return;
      const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
      targetX.set(point.x);
      targetY.set(point.y);
    };
    const onLeave = () => { targetX.set(640); targetY.set(170); };
    section.addEventListener("pointermove", onMove);
    section.addEventListener("pointerleave", onLeave);
    return () => { section.removeEventListener("pointermove", onMove); section.removeEventListener("pointerleave", onLeave); };
  }, [calm, targetX, targetY]);

  const half = (path: (r: number) => string, slide: string) => ({ path, style: { animation: "slide-a 11s cubic-bezier(0.65,0,0.35,1) infinite alternate", ["--slide" as string]: slide } });
  const halves = [half(dome, "-22px"), half(bowl, "22px")];

  return (
    <svg ref={svg} viewBox="0 0 1200 660" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden="true" className="absolute inset-0 size-full">
      <defs>
        <radialGradient id="cta-light"><stop stopColor="#fff" /><stop offset="0.5" stopColor="#fff" stopOpacity="0.6" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <mask id="cta-mask" maskUnits="userSpaceOnUse" x="-400" y="-200" width="2000" height="1100"><motion.circle cx={x} cy={y} r="480" fill="url(#cta-light)" /></mask>
        <linearGradient id="cta-silver" gradientUnits="userSpaceOnUse" x1="270" y1="0" x2="1280" y2="660"><stop stopColor="#8c8c8c" /><stop offset="0.35" stopColor="#fff" /><stop offset="0.6" stopColor="#9a9a9a" /><stop offset="1" stopColor="#e8e8e8" /></linearGradient>
      </defs>
      {/* Setting-out lines */}
      <path d={`M-400 ${CUT}h2000M${TOP} -200v1100M${BOTTOM} -200v1100M${TOP - 430} -200v1100M${BOTTOM + 430} -200v1100`} stroke="#1f1f1f" />
      {halves.map(({ path, style }, h) => (
        <g key={h} style={style}>
          {RINGS.map((r, i) => <path key={r} d={path(r)} fill={gray(h ? 26 - i * 1.3 : 11 + i * 2.6)} stroke={gray(50 + i * 2)} />)}
        </g>
      ))}
      <g mask="url(#cta-mask)">
        {halves.map(({ path, style }, h) => (
          <g key={h} style={style}>
            {RINGS.map((r, i) => <path key={r} d={path(r)} stroke="url(#cta-silver)" strokeWidth={i === RINGS.length - 1 ? 2 : 1.25} style={{ animation: "ring 9s ease-in-out infinite", animationDelay: `${-i * 0.55}s` }} />)}
          </g>
        ))}
      </g>
    </svg>
  );
}

export function ClosingCta() {
  const rest = useRest<HTMLElement>();
  return (
    <section ref={rest} aria-labelledby="cta-title" className="relative isolate overflow-hidden border-t border-[#1c1c1c]">
      <div className="absolute inset-0 -z-10 max-md:top-[190px] max-md:opacity-90">
        <Contours />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,#080808_8%,rgb(8_8_8/0.82)_34%,transparent_62%)] max-md:bg-[linear-gradient(#080808,transparent_45%)]" />
      </div>
      <div className="wrap flex min-h-[clamp(520px,46vw,620px)] flex-col justify-center pt-20 max-md:justify-start max-md:pb-[300px]">
        <h2 id="cta-title" className="max-w-[11ch] text-[clamp(2.375rem,5.4vw,4.25rem)] leading-none tracking-[-0.05em]">
          <TextReveal text="Your next breakthrough starts here." />
        </h2>
        <Reveal delay={0.25}>
          <p className="mt-5 text-[1.0625rem] text-[#c4c4c4]">Discover what becomes possible with Sage.</p>
          <ButtonLink href="#demo" className="mt-7">Try Sage <ArrowRight className="transition-transform duration-300 group-hover/btn:translate-x-0.5" /></ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}
