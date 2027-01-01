import { useEffect, useRef } from "react";
import { useMotionState } from "@/lib/motion";

const GAP = 24;
const LENGTH = 9;
const SHADES = 12;

/**
 * "Intelligence with intention", drawn literally. A field of needles starts scattered,
 * then turns to face one point. The point drifts by itself and follows the pointer.
 */
export function NeedleField({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { calm, paused } = useMotionState();
  const still = useRef(false);
  const wake = useRef(() => {});
  still.current = calm || paused;

  useEffect(() => { wake.current(); }, [calm, paused]);

  useEffect(() => {
    const canvas = ref.current!;
    const area = canvas.parentElement!;
    const context = canvas.getContext("2d");
    if (!context) return;

    let width = 0, height = 0, frame = 0, seen = true, last = 0, clock = 0;
    let order = still.current ? 1 : 0; // 0 scattered, 1 aligned
    let columns = 0, rows = 0;
    let scatter = new Float32Array(0);
    const focus = { x: 0, y: 0 };
    let pointer: { x: number; y: number } | null = null;

    const draw = () => {
      context.clearRect(0, 0, width, height);
      const buckets = Array.from({ length: SHADES }, () => new Path2D());
      const reach = Math.max(340, width * 0.3);
      const eased = 1 - (1 - order) ** 3;
      for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
          const x = (column + 0.5) * GAP + (width - columns * GAP) / 2;
          const y = (row + 0.5) * GAP;
          const dx = focus.x - x, dy = focus.y - y;
          const distance = Math.hypot(dx, dy);
          // Far from the point, needles wander a little. Close to it, they hold.
          const wander = Math.sin(x * 0.006 + clock * 0.32) * Math.cos(y * 0.008 - clock * 0.25) * Math.min(1, distance / (reach * 1.6)) * 0.9;
          const angle = Math.atan2(dy, dx) + wander + scatter[row * columns + column] * (1 - eased);
          const glow = Math.exp(-((distance / reach) ** 2));
          const hole = Math.min(1, distance / 46); // the point itself stays dark
          const strength = (0.1 + 0.9 * glow) * hole * (0.35 + 0.65 * eased);
          const shade = Math.min(SHADES - 1, Math.floor(strength * SHADES));
          const half = (LENGTH / 2) * (0.62 + 0.6 * glow);
          const cos = Math.cos(angle) * half, sin = Math.sin(angle) * half;
          buckets[shade].moveTo(x - cos, y - sin);
          buckets[shade].lineTo(x + cos, y + sin);
        }
      }
      context.lineWidth = 1;
      context.lineCap = "round";
      buckets.forEach((path, shade) => {
        context.strokeStyle = `rgb(255 255 255 / ${(0.05 + 0.6 * ((shade + 0.5) / SHADES) ** 1.5).toFixed(3)})`;
        context.stroke(path);
      });
    };

    const home = () => ({ x: width * (width < 768 ? 0.78 : 0.535) + Math.cos(clock * 0.36) * width * 0.035, y: 128 + Math.sin(clock * 0.5) * 34 });

    const tick = (now: number) => {
      const dt = Math.min(Math.max(now - last, 0) / 1000, 0.05); // a frame can carry a time from before the loop began
      last = now;
      clock += dt;
      order = Math.min(1, order + dt / 2.1);
      const target = pointer ?? home();
      const follow = 1 - Math.exp(-dt * (pointer ? 4.2 : 1.6));
      focus.x += (target.x - focus.x) * follow;
      focus.y += (target.y - focus.y) * follow;
      draw();
      frame = seen && !still.current ? requestAnimationFrame(tick) : 0;
    };

    wake.current = () => {
      if (still.current) { if (calm) { order = 1; Object.assign(focus, home()); draw(); } return; }
      if (frame || !seen) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const resize = () => {
      const ratio = Math.min(devicePixelRatio || 1, 2);
      const first = width === 0;
      width = area.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      columns = Math.ceil(width / GAP);
      rows = Math.ceil(height / GAP);
      scatter = Float32Array.from({ length: columns * rows }, (_, i) => (Math.sin(i * 127.1) * 43758.5453 % 1) * Math.PI);
      if (first) Object.assign(focus, home());
      draw();
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const box = canvas.getBoundingClientRect();
      const y = event.clientY - box.top;
      pointer = y < height ? { x: event.clientX - box.left, y } : null;
    };
    const onLeave = () => { pointer = null; };

    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    const sight = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; wake.current(); });
    sight.observe(canvas);
    area.addEventListener("pointermove", onMove);
    area.addEventListener("pointerleave", onLeave);
    resize();
    wake.current();
    return () => {
      cancelAnimationFrame(frame);
      wake.current = () => {};
      sizes.disconnect();
      sight.disconnect();
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("pointerleave", onLeave);
    };
  }, [calm]);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
