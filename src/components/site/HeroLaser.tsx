import { useEffect, useState, type RefObject } from "react";
import { useMotionState } from "@/lib/motion";
import LaserFlow from "@/components/ui/LaserFlow";

/** Pixel density of each quality step. After the last one the beam holds still. */
const DENSITY = [1.5, 1, 0.7];
const SLOW_FRAME = 26; // ms, about 38 frames a second

/**
 * Asks a background thread whether WebGL 2 runs on a real graphics chip, and waits for that chip to be free.
 * Asking on the page itself would freeze the headline's entrance for over half a second on a first visit.
 * False means no beam, and the hero stays as it was.
 */
export function graphicsReady(): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      const url = URL.createObjectURL(new Blob([`
        const gl = new OffscreenCanvas(1, 1).getContext("webgl2", { failIfMajorPerformanceCaveat: true });
        if (gl) { gl.clear(gl.COLOR_BUFFER_BIT); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); }
        postMessage(gl !== null);
      `], { type: "text/javascript" }));
      const worker = new Worker(url);
      const finish = (answer: boolean) => { worker.terminate(); URL.revokeObjectURL(url); resolve(answer); };
      worker.onmessage = (event) => finish(event.data === true);
      worker.onerror = () => finish(false);
    } catch {
      resolve(false);
    }
  });
}

/** The hero's light: a beam that falls between the headline and the description and lands on the demo window. */
export function HeroLaser({ surface }: { surface: RefObject<HTMLElement | null> }) {
  const { calm, paused } = useMotionState();
  const [supported, setSupported] = useState(false);
  const [step, setStep] = useState(0);
  const [narrow, setNarrow] = useState(() => matchMedia("(max-width: 1023px)").matches);
  const spent = step >= DENSITY.length;
  const still = calm || paused || spent;

  useEffect(() => {
    let here = true;
    graphicsReady().then((ready) => { if (here) setSupported(ready); });
    return () => { here = false; };
  }, []);

  useEffect(() => {
    const query = matchMedia("(max-width: 1023px)");
    const update = () => setNarrow(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // Watch the frame rate near the top of the page and step the density down if it stays low
  useEffect(() => {
    if (!supported || still) return;
    let frame = 0, last = 0, gaps: number[] = [];
    const tick = (now: number) => {
      const gap = now - last;
      last = now;
      if (gap < 250 && scrollY < 500) gaps.push(gap); // longer gaps are a hidden tab, not a slow one
      if (gaps.length === 90) {
        const middle = gaps.sort((a, b) => a - b)[45];
        if (middle > SLOW_FRAME) return setStep((value) => value + 1);
        gaps = [];
      }
      frame = requestAnimationFrame(tick);
    };
    const start = setTimeout(() => { frame = requestAnimationFrame(tick); }, 2500);
    return () => { clearTimeout(start); cancelAnimationFrame(frame); };
  }, [supported, still, step]);

  if (!supported) return null;
  return (
    <div aria-hidden="true" className="hero-laser">
      {/* LaserFlow rereads its density when it is resized, so each step is one pixel shorter */}
      <div style={{ height: `calc(100% - ${step}px)` }}>
        <LaserFlow
          surfaceRef={surface}
          beamPosition={narrow ? 0.925 : 0.535}
          color="#281966"
          // Lower than the sample's 1.8, 1.5 and 1.5, which bleach this hero to white behind the text.
          // Fog is raised from 0.2 so the purple stays rich at the lower intensity.
          intensity={0.32}
          flare={narrow ? 1.1 : 1.2}
          // A wide column of light on desktop. On narrow screens it stands beside the text, so it grows less.
          beamWidth={narrow ? 1.75 : 3.3}
          fog={0.45}
          spread={1.9}
          spill={1}
          dust={1.6}
          streaks={1.5}
          dots={1}
          pulse={1.5}
          speed={1.5}
          seed={3}
          dpr={Math.min(devicePixelRatio || 1, DENSITY[Math.min(step, DENSITY.length - 1)])}
          paused={still}
          mouseInteraction={!still}
          intro
        />
      </div>
    </div>
  );
}
