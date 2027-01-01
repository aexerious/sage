import type { Arc } from "cobe";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import { EASE, useMotionState } from "@/lib/motion";
import { Card, CardText } from "./Bento";

const PLACES = [
  { name: "Timbuktu", at: [16.77, -3.0], note: "Families here have kept libraries of handwritten books for centuries." },
  { name: "Samarkand", at: [39.65, 66.96], note: "In the 1420s, Ulugh Beg built an observatory to chart the stars." },
  { name: "Kyoto", at: [35.01, 135.77], note: "Broken tea bowls were mended with lacquer and gold, and prized for it." },
  { name: "Tahiti", at: [-17.65, -149.43], note: "Navigators crossed the Pacific by reading stars, swells and birds." },
  { name: "Cusco", at: [-13.53, -71.97], note: "Inca officials kept records in knotted cords called quipu." },
] satisfies { name: string; at: [number, number]; note: string }[];

/** One route around the world, place to place. Every leg stays under half a turn, so none cuts through the globe */
const ROUTE = [0, 1, 2, 3, 4].map((i) => ({ from: PLACES[i].at, to: PLACES[(i + 1) % PLACES.length].at }));

const TAU = Math.PI * 2;
const TILT = 0.28;
const RADIUS = 0.8; // cobe's sphere, as a share of half the canvas
const LIFT = 0.015; // how far the markers and the ends of the arcs sit above it
const SPIN = 0.13; // radians a second, about 48 seconds a turn
const FLOW = 0.2; // legs a second for the light on the arcs
const HOLD = 6; // seconds to rest on a chosen place

/** The turn that brings a longitude to the front */
const facing = (longitude: number) => Math.PI - ((longitude * Math.PI) / 180 - Math.PI / 2);
/** Where a place falls on the canvas, from 0 to 1, and how far it is turned towards the viewer */
function project([latitude, longitude]: [number, number], phi: number) {
  const a = (latitude * Math.PI) / 180, b = (longitude * Math.PI) / 180 - Math.PI, r = RADIUS + LIFT;
  const x = -Math.cos(a) * Math.cos(b), y = Math.sin(a), z = Math.cos(a) * Math.sin(b);
  const across = Math.cos(phi) * x + Math.sin(phi) * z, near = Math.cos(phi) * z - Math.sin(phi) * x;
  return { x: (1 + across * r) / 2, y: (1 - (Math.cos(TILT) * y - Math.sin(TILT) * near) * r) / 2, depth: Math.sin(TILT) * y + Math.cos(TILT) * near };
}

/** The faint route, then the light running along it: a soft tail under a bright head. Without `flow`, the route alone */
function arcs(flow: number | null): Arc[] {
  const lines: Arc[] = ROUTE.map((leg) => ({ ...leg, color: [0.4, 0.4, 0.4] }));
  if (flow === null) return lines;
  const part = (length: number, shade: number) => ROUTE.map((leg, i): Arc => {
    const head = (flow + i * 0.42) % 1.5;
    return { ...leg, color: [shade, shade, shade], progress: [Math.min(1, Math.max(0, head - length)), Math.min(1, head)] };
  });
  return [...lines, ...part(0.4, 0.68), ...part(0.2, 1)];
}

const gap = (from: number, to: number) => ((((to - from) % TAU) + TAU + Math.PI) % TAU) - Math.PI;

export function GlobeCard() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<HTMLCanvasElement>(null);
  const { calm, paused } = useMotionState();
  const [nearest, setNearest] = useState(0);
  const [live, setLive] = useState(false);
  const still = useRef(false);
  still.current = calm || paused;
  const control = useRef({ wake: () => {}, goTo: (_: number) => {} });

  useEffect(() => { control.current.wake(); }, [calm, paused]);

  // Magic UI's Globe idea on the same engine (cobe). Frames are drawn only while it is seen and moving.
  useEffect(() => {
    const element = canvas.current!;
    const globe = { phi: facing(-30), speed: 0, target: null as number | null, hold: 0, held: null as number | null, push: 0 };
    let api: { update: (state: object) => void; destroy: () => void } | null = null;
    let frame = 0, last = 0, seen = false, gone = false, shown = 0, flow = 0.5, side = element.clientWidth;

    const pen = labels.current!.getContext("2d")!;
    const lit = PLACES.map((_, i) => (i === 0 ? 1 : 0)); // how far each label is highlighted
    let ring = 0;

    // Each label follows its marker, and fades before it reaches the edge. They are drawn, not page elements:
    // moving five elements a frame makes the browser recheck the page, which slow phones cannot keep up with
    const label = () => {
      const ratio = pen.canvas.width / side;
      pen.setTransform(ratio, 0, 0, ratio, 0, 0);
      pen.clearRect(0, 0, side, side);
      pen.font = '12px "Geist Mono Variable", ui-monospace, Consolas, monospace';
      pen.textAlign = "center";
      pen.textBaseline = "middle";
      pen.lineWidth = 1;
      const mix = (from: number, to: number, share: number) => { const v = Math.round(from + (to - from) * share); return `rgb(${v} ${v} ${v})`; };
      PLACES.forEach(({ name, at }, i) => {
        const { x, y, depth } = project(at, globe.phi);
        const seen = Math.min(1, Math.max(0, (depth - 0.22) / 0.2));
        if (!seen) return;
        const left = x * side, top = y * side;
        if (i === shown && !calm) {
          const t = Math.min(1, ring / 0.7), out = 1 - (1 - t) ** 4;
          pen.globalAlpha = seen * 0.7 * (1 - out);
          pen.strokeStyle = "#fff";
          pen.beginPath();
          pen.arc(left, top, 3.5 + 10.5 * out, 0, TAU);
          pen.stroke();
        }
        const width = pen.measureText(name).width + 14;
        pen.globalAlpha = seen;
        pen.fillStyle = "rgb(8 8 8 / 0.85)";
        pen.strokeStyle = mix(38, 56, lit[i]);
        pen.beginPath();
        pen.roundRect(left - width / 2, top - 33, width, 23, 4);
        pen.fill();
        pen.stroke();
        pen.fillStyle = mix(138, 245, lit[i]);
        pen.fillText(name, left, top - 21);
      });
    };

    const draw = (size = {}) => {
      if (!api) return;
      api.update({ ...size, phi: globe.phi, arcs: arcs(calm ? null : flow) });
      label();
    };

    const tick = (now: number) => {
      const dt = Math.min(Math.max(now - last, 0) / 1000, 0.05); // the first frame can be stamped before the wake that asked for it
      last = now;
      let moving = false;
      if (!still.current) flow = (flow + dt * FLOW) % 1.5;
      if (globe.target !== null) {
        const left = gap(globe.phi, globe.target);
        globe.speed += (left * 26 - globe.speed * 10.5) * dt;
        globe.phi += globe.speed * dt;
        moving = Math.abs(left) > 0.002 || Math.abs(globe.speed) > 0.002;
        if (!moving) {
          globe.hold += dt;
          if (globe.hold > HOLD && !still.current) { globe.target = null; globe.speed = 0; }
        }
      } else if (globe.held === null) {
        globe.push *= Math.exp(-dt * 2.6);
        globe.phi += ((still.current ? 0 : -SPIN) + globe.push) * dt;
        moving = Math.abs(globe.push) > 0.01;
      } else moving = true;

      const closest = PLACES.reduce((best, { at }, i) => Math.abs(gap(globe.phi, facing(at[1]))) < Math.abs(gap(globe.phi, facing(PLACES[best].at[1]))) ? i : best, 0);
      if (closest !== shown) { shown = closest; setNearest(closest); }
      ring = (ring + dt / 2.8) % 1;
      PLACES.forEach((_, i) => { lit[i] += ((i === shown ? 1 : 0) - lit[i]) * (1 - Math.exp(-dt * 7)); });
      draw();
      frame = seen && (moving || !still.current) ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (!api || !seen || frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    control.current = {
      wake,
      goTo: (index) => {
        globe.target = facing(PLACES[index].at[1]);
        globe.hold = 0;
        if (calm) { globe.phi = globe.target; globe.speed = 0; lit.fill(0)[index] = 1; }
        if (calm || !api) { shown = index; setNearest(index); }
        wake();
      },
    };

    const start = async () => {
      const { default: createGlobe } = await import("cobe");
      if (gone) return;
      const test = document.createElement("canvas");
      if (!(test.getContext("webgl2") || test.getContext("webgl"))) return;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      const pixels = element.clientWidth * ratio;
      api = createGlobe(element, {
        devicePixelRatio: 1, width: pixels, height: pixels, phi: globe.phi, theta: TILT,
        dark: 1, diffuse: 1.5, mapSamples: 26000, mapBrightness: 4.6, mapBaseBrightness: 0.015,
        baseColor: [0.34, 0.34, 0.34], markerColor: [1, 1, 1], glowColor: [0.12, 0.12, 0.12],
        markers: PLACES.map(({ at }) => ({ location: at, size: 0.04 })), markerElevation: LIFT,
        arcs: arcs(null), arcWidth: 0.85, arcHeight: 0.38,
      });
      pen.canvas.width = pen.canvas.height = pixels;
      draw();
      void document.fonts.load('12px "Geist Mono Variable"').then(() => { if (!gone) draw(); });
      setLive(true);
      wake();
    };

    // The engine loads shortly before the card is reached
    const near = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { near.disconnect(); void start(); } }, { rootMargin: "600px" });
    const sight = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; wake(); });
    near.observe(element);
    sight.observe(element);
    const sizes = new ResizeObserver(() => {
      side = element.clientWidth;
      const pixels = side * Math.min(devicePixelRatio || 1, 2);
      pen.canvas.width = pen.canvas.height = pixels;
      draw({ width: pixels, height: pixels });
    });
    sizes.observe(element);

    const down = (event: PointerEvent) => {
      if (event.button) return;
      globe.held = event.clientX;
      globe.target = null;
      globe.speed = 0;
      globe.push = 0;
      element.setPointerCapture(event.pointerId);
      wake();
    };
    const move = (event: PointerEvent) => {
      if (globe.held === null) return;
      const turn = (event.clientX - globe.held) / (element.clientWidth * 0.4);
      globe.held = event.clientX;
      globe.phi += turn;
      globe.push = Math.max(-3, Math.min(3, turn * 40));
    };
    const up = () => { globe.held = null; if (still.current) globe.push = 0; wake(); };
    element.addEventListener("pointerdown", down);
    element.addEventListener("pointermove", move);
    element.addEventListener("lostpointercapture", up);
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      near.disconnect(); sight.disconnect(); sizes.disconnect();
      element.removeEventListener("pointerdown", down);
      element.removeEventListener("pointermove", move);
      element.removeEventListener("lostpointercapture", up);
      api?.destroy();
    };
  }, [calm]);

  return (
    <Card area="lg:col-span-4 lg:row-span-2" labelledBy="card-globe" className="flex flex-col">
      <CardText id="card-globe" title="A world of knowledge." className="p-5 sm:p-6">People have kept knowledge in cords, stars and stories. Turn the globe to meet a few of them.</CardText>

      <div className="relative grid flex-1 place-items-center overflow-hidden">
        {/* A few meridians of the same sphere, continuing past the card's edge */}
        <svg viewBox="0 0 400 400" fill="none" stroke="#1f1f1f" aria-hidden="true" className="absolute w-[142%] max-w-[600px]">
          <circle cx="200" cy="200" r="150" /><circle cx="200" cy="200" r="174" /><circle cx="200" cy="200" r="199" /><path d="M0 200h400M200 0v400" />
        </svg>
        <div className="relative aspect-square w-full max-w-[400px]">
          <canvas ref={canvas} aria-hidden="true" className={cx("size-full cursor-grab touch-pan-y transition-opacity duration-1000 active:cursor-grabbing", live ? "opacity-100" : "opacity-0")} />
          <canvas ref={labels} aria-hidden="true" className={cx("pointer-events-none absolute inset-0 size-full transition-opacity duration-1000", live ? "opacity-100" : "opacity-0")} />
        </div>
      </div>

      <div className="relative border-t border-line bg-[#0a0a0a] p-5 sm:px-6">
        <div className="grid min-h-[92px]">
          <AnimatePresence initial={false}>
            <motion.div
              key={nearest}
              className="col-start-1 row-start-1"
              initial={{ opacity: 0, y: 8, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.6, ease: EASE, delay: 0.15 } }}
              exit={{ opacity: 0, filter: "blur(6px)", transition: { duration: 0.2 } }}
            >
              <p className="font-medium">{PLACES[nearest].name}</p>
              <p className="mt-0.5 text-[0.9375rem] leading-normal text-soft">{PLACES[nearest].note}</p>
            </motion.div>
          </AnimatePresence>
        </div>
        <div role="group" aria-label="Turn the globe to" className="-mx-1.5 mt-2 flex flex-wrap">
          {PLACES.map(({ name }, i) => (
            <button key={name} type="button" aria-pressed={i === nearest} onClick={() => control.current.goTo(i)} className={cx("h-8 rounded-sm px-1.5 text-[0.8125rem] transition-colors", i === nearest ? "text-ink underline decoration-faint underline-offset-4" : "text-quiet hover:text-ink")}>{name}</button>
          ))}
        </div>
      </div>
    </Card>
  );
}
