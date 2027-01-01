/*
  Icon Cloud, after Magic UI (https://magicui.design/docs/components/icon-cloud).
  Kept from the original: the Fibonacci sphere, the depth formulas for size and opacity, steering by cursor position,
  dragging, and bringing a clicked icon to the front.
  Changed for Sage: fits its container and the screen's resolution; turns by time, not by frame, so it is equally fast on every
  display; eases every change of speed; draws from back to front; does not crop icons to a circle; works by touch;
  and follows the page's own pause button. React does not re-render while it moves.

  MIT License. Copyright (c) Magic UI

  Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation
  files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy,
  modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software
  is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be
  included in all copies or substantial portions of the Software.

  THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES
  OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
  LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR
  IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
*/
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";

interface IconCloudProps {
  /** Square images, one per icon */
  images: string[];
  label: string;
  /** Holds the cloud still. It can still be dragged */
  paused?: boolean;
  /** Reduced motion: nothing moves except under the visitor's own hand */
  calm?: boolean;
  className?: string;
}

type Point = [x: number, y: number, z: number]; // right, down, towards the viewer

const IDLE: [number, number] = [0.3, 0.07]; // radians a second, right and down: about 20 seconds a turn
const ICON = 0.37; // an icon at the front, as a share of the sphere's radius
const SHARP = 128, SMALL = 48; // the two sizes each icon is prepared in

const sphere = (count: number) => Array.from({ length: count }, (_, i): Point => {
  const y = (i * 2) / count - 1 + 1 / count;
  const r = Math.sqrt(1 - y * y), phi = i * Math.PI * (3 - Math.sqrt(5));
  return [Math.cos(phi) * r, y, Math.sin(phi) * r];
});
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

export function IconCloud({ images, label, paused = false, calm = false, className }: IconCloudProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const still = useRef(false);
  still.current = paused || calm;
  const wakeRef = useRef(() => {});

  useEffect(() => { wakeRef.current(); }, [paused]);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const points = sphere(images.length);
    const sprites: ([HTMLCanvasElement, HTMLCanvasElement] | undefined)[] = [];
    const speed: [number, number] = still.current ? [0, 0] : [...IDLE];
    let width = 0, height = 0, ratio = 1, limit = 2, radius = 0;
    let cursor: { x: number; y: number } | null = null;
    let drag: { id: number; x: number; y: number; at: number; far: number } | null = null;
    let flight: { index: number; from: number; time: number; length: number } | null = null;
    let frame = 0, last = 0, seen = false, gone = false, loaded = false, slow = 0;

    /** Turns the sphere so that its front moves right and down by these angles */
    const turn = (right: number, down: number) => {
      const cr = Math.cos(right), sr = Math.sin(right), cd = Math.cos(down), sd = Math.sin(down);
      for (const p of points) {
        const x = p[0] * cr + p[2] * sr, z = p[2] * cr - p[0] * sr;
        const y = p[1] * cd + z * sd, depth = z * cd - p[1] * sd;
        const length = Math.hypot(x, y, depth); // keeps rounding errors from ever adding up
        p[0] = x / length; p[1] = y / length; p[2] = depth / length;
      }
    };

    const draw = () => {
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.imageSmoothingQuality = "high";
      for (const i of points.map((_, i) => i).sort((a, b) => points[a][2] - points[b][2])) {
        const sprite = sprites[i];
        if (!sprite) continue;
        const [x, y, z] = points[i];
        const size = radius * ICON * ((z * 100 + 200) / 300);
        ctx.globalAlpha = Math.max(0.2, Math.min(1, (z * 100 + 150) / 200));
        ctx.drawImage(sprite[size * ratio > SMALL ? 0 : 1], width / 2 + x * radius - size / 2, height / 2 + y * radius - size / 2, size, size);
      }
    };

    const tick = (now: number) => {
      frame = 0;
      const passed = Math.max(now - last, 0), dt = Math.min(passed, 50) / 1000;
      last = now;
      let moving = true;
      if (flight) {
        flight.time += dt;
        const t = Math.min(1, flight.time / flight.length), [x, y, z] = points[flight.index];
        const away = Math.acos(Math.max(-1, Math.min(1, z))), side = Math.hypot(x, y);
        const step = away - flight.from * (1 - ease(t));
        if (side > 1e-4) turn((-x / side) * step, (-y / side) * step);
        if (t === 1) flight = null;
      } else if (!drag) {
        // The side under the cursor comes forward, faster towards the edge
        let goal: [number, number] = still.current ? [0, 0] : IDLE;
        if (cursor && !still.current) {
          const x = (cursor.x / width) * 2 - 1, y = (cursor.y / height) * 2 - 1, pull = 0.12 + Math.min(1, Math.hypot(x, y)) * 0.38;
          goal = [-x * pull, -y * pull];
        }
        const follow = 1 - Math.exp(-dt * 2.6);
        speed[0] += (goal[0] - speed[0]) * follow;
        speed[1] += (goal[1] - speed[1]) * follow;
        turn(speed[0] * dt, speed[1] * dt);
        moving = !still.current || Math.hypot(...speed) > 0.004;
      }
      draw();
      // A device that cannot keep up gets a lighter picture
      slow = passed > 40 && passed < 400 ? slow + 1 : Math.max(0, slow - 0.5);
      if (slow > 30 && limit > 1) { limit = 1; slow = 0; fit(); }
      if (seen && moving) frame = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!loaded || !seen || frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    wakeRef.current = wake;

    const fit = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      ratio = Math.min(devicePixelRatio || 1, limit);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      // The widest point is an icon at the side, two thirds of full size
      radius = Math.max(0, Math.min(width / 2 - 12, height / 2 - 26)) / (1 + ICON / 3);
      if (loaded) draw();
    };

    const load = async () => {
      await Promise.all(images.map(async (src, i) => {
        const image = new Image();
        image.src = src;
        try { await image.decode(); } catch { return; }
        sprites[i] = [SHARP, SMALL].map((side) => {
          const sprite = document.createElement("canvas");
          sprite.width = sprite.height = side;
          sprite.getContext("2d")?.drawImage(image, 0, 0, side, side);
          return sprite;
        }) as [HTMLCanvasElement, HTMLCanvasElement];
      }));
      if (gone) return;
      loaded = true;
      fit();
      setReady(true);
      wake();
    };

    const near = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { near.disconnect(); void load(); } }, { rootMargin: "600px" });
    const sight = new IntersectionObserver((entries) => { seen = entries.at(-1)!.isIntersecting; wake(); });
    const sizes = new ResizeObserver(fit);
    near.observe(canvas);
    sight.observe(canvas);
    sizes.observe(canvas);

    const place = (event: PointerEvent) => { const box = canvas.getBoundingClientRect(); return { x: event.clientX - box.left, y: event.clientY - box.top }; };
    const down = (event: PointerEvent) => {
      if (event.button || !radius) return;
      const at = place(event);
      drag = { id: event.pointerId, ...at, at: performance.now(), far: 0 };
      flight = null;
      speed[0] = speed[1] = 0;
      canvas.setPointerCapture(event.pointerId);
      wake();
    };
    const move = (event: PointerEvent) => {
      const at = place(event);
      if (event.pointerType === "mouse") cursor = at;
      if (!drag || drag.id !== event.pointerId) return;
      const right = (at.x - drag.x) / radius, below = (at.y - drag.y) / radius, now = performance.now(), gap = Math.max(now - drag.at, 8) / 1000;
      turn(right, below);
      const keep = Math.exp(-gap * 30);
      speed[0] = speed[0] * keep + Math.max(-4, Math.min(4, right / gap)) * (1 - keep);
      speed[1] = speed[1] * keep + Math.max(-4, Math.min(4, below / gap)) * (1 - keep);
      drag = { id: drag.id, ...at, at: now, far: drag.far + Math.hypot(right, below) * radius };
      wake();
    };
    const up = (event: PointerEvent) => {
      if (!drag || drag.id !== event.pointerId) return;
      const { far, at } = drag, { x, y } = place(event);
      drag = null;
      if (calm || performance.now() - at > 80) speed[0] = speed[1] = 0;
      if (event.type === "pointerup" && far < 6) {
        // A click brings the icon under it to the front
        let index = -1;
        points.forEach((p, i) => {
          const reach = (radius * ICON * ((p[2] * 100 + 200) / 300)) / 2;
          if (Math.abs(x - width / 2 - p[0] * radius) < reach && Math.abs(y - height / 2 - p[1] * radius) < reach && (index < 0 || p[2] > points[index][2])) index = i;
        });
        if (index >= 0) {
          const from = Math.acos(Math.max(-1, Math.min(1, points[index][2])));
          flight = { index, from, time: 0, length: calm ? 0.001 : Math.min(2, Math.max(0.8, from)) };
        }
      }
      wake();
    };
    const leave = () => { cursor = null; };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    canvas.addEventListener("pointerleave", leave);
    return () => {
      gone = true;
      wakeRef.current = () => {};
      cancelAnimationFrame(frame);
      near.disconnect(); sight.disconnect(); sizes.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("pointerleave", leave);
    };
  }, [images, calm]);

  return <canvas ref={ref} role="img" aria-label={label} className={cx("cursor-grab touch-pan-y transition-opacity duration-1000 active:cursor-grabbing", ready ? "opacity-100" : "opacity-0", className)} />;
}
