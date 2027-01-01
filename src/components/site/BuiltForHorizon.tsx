import { useInView } from "motion/react";
import { memo, useEffect, useRef, useState } from "react";
import { graphicsReady } from "@/components/site/HeroLaser";
import { horizonMask } from "@/components/site/horizonMask";
import GradientASCII from "@/components/ui/GradientASCII";
import { useMotionState } from "@/lib/motion";

const COLORS = ["#281966", "#F6F4FF", "#A59AE8", "#7050D4"];
/** Pixel density of each quality step. After the last one the horizon holds still. */
const DENSITY = [1.5, 1, 0.75];
const SLOW_FRAME = 26; // ms, about 38 frames a second

/** Characters keep their proportions and only change size: smaller on a phone, so the horizon still reads as one */
const cellFor = (width: number) => (width < 640 ? 13 : width < 1024 ? 15 : 18);

/** The ASCII horizon behind "Built for". It takes no props, so the rotating words never re-render it. */
export const BuiltForHorizon = memo(function BuiltForHorizon() {
  const ref = useRef<HTMLDivElement>(null);
  const sky = useRef<HTMLDivElement>(null);
  const near = useInView(ref, { margin: "60% 0px", once: true });
  const seen = useInView(ref, { amount: 0.3 });
  const { calm, paused } = useMotionState();
  const [supported, setSupported] = useState(false);
  const [step, setStep] = useState(0);
  const [cell, setCell] = useState(() => cellFor(innerWidth));
  const still = calm || paused || step >= DENSITY.length;

  useEffect(() => {
    if (!near) return;
    let here = true;
    graphicsReady().then((ready) => { if (here) setSupported(ready); });
    return () => { here = false; };
  }, [near]);

  // Keep the character size and the mask in step with the section. A new mask is swapped in only once it is decoded.
  useEffect(() => {
    const section = ref.current, target = sky.current;
    if (!supported || !section || !target) return;
    let latest = 0;
    const observer = new ResizeObserver(() => {
      const turn = ++latest, image = new Image();
      setCell(cellFor(innerWidth));
      image.src = horizonMask(section.clientWidth, section.clientHeight, innerWidth);
      image.decode().then(() => {
        if (turn !== latest) return;
        target.style.maskImage = `url(${image.src})`;
        target.style.visibility = "visible";
      }, () => {});
    });
    observer.observe(section);
    return () => { latest = -1; observer.disconnect(); };
  }, [supported]);

  // Watch the frame rate while the section is on screen and step the density down if it stays low
  useEffect(() => {
    if (!supported || still || !seen) return;
    let frame = 0, last = 0, gaps: number[] = [];
    const tick = (now: number) => {
      const gap = now - last;
      last = now;
      if (gap < 250) gaps.push(gap); // longer gaps are a hidden tab, not a slow one
      if (gaps.length === 90) {
        const middle = gaps.sort((a, b) => a - b)[45];
        if (middle > SLOW_FRAME) return setStep((value) => value + 1);
        gaps = [];
      }
      frame = requestAnimationFrame(tick);
    };
    const start = setTimeout(() => { frame = requestAnimationFrame(tick); }, 1000);
    return () => { clearTimeout(start); cancelAnimationFrame(frame); };
  }, [supported, still, seen, step]);

  return (
    <div ref={ref} aria-hidden="true" className="horizon">
      {supported && (
        // GradientASCII rereads its density when it is resized, so each step is one pixel shorter
        <div ref={sky} className="horizon-sky" style={{ height: `calc(100% - ${step}px)` }}>
          <GradientASCII
            colors={COLORS}
            shape="horizon"
            characters=" =+xX0S8#@"
            cellSize={cell}
            density={0.8}
            glyphOpacity={0.85}
            glow={0.2}
            depthOfField={0}
            flicker={0.2}
            softness={0.5}
            scale={1}
            flow={0.5}
            speed={1}
            gradientOpacity={0.9}
            grain={0.08}
            variation={0}
            fontFamily='"Geist Mono Variable", ui-monospace, Consolas, monospace'
            dpr={Math.min(devicePixelRatio || 1, DENSITY[Math.min(step, DENSITY.length - 1)])}
            paused={still}
            mouseInteraction={!still}
            scrambleRadius={0.1}
            clickEffect={still ? "none" : "wave"}
            intro
            lightMode={false}
          />
        </div>
      )}
    </div>
  );
});
