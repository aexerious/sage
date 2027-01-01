import { MotionConfig, useInView, useReducedMotion } from "motion/react";
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";

export const EASE = [0.22, 1, 0.36, 1] as const;

interface MotionState {
  /** Reduced motion is on: show finished states, loop nothing */
  calm: boolean;
  /** The visitor pressed "Pause motion" */
  paused: boolean;
  togglePaused: () => void;
}

const MotionContext = createContext<MotionState>({ calm: false, paused: false, togglePaused: () => {} });

export function MotionProvider({ children }: { children: ReactNode }) {
  const calm = useReducedMotion() ?? false;
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    document.documentElement.classList.toggle("is-paused", paused);
  }, [paused]);
  const value = useMemo(() => ({ calm, paused, togglePaused: () => setPaused((on) => !on) }), [calm, paused]);
  return (
    <MotionContext value={value}>
      <MotionConfig reducedMotion="user" transition={{ duration: 0.7, ease: EASE }}>
        {children}
      </MotionConfig>
    </MotionContext>
  );
}

export const useMotionState = () => useContext(MotionContext);

/** True while the element is on screen and nothing has asked for stillness */
export function useActive(ref: RefObject<Element | null>, amount = 0.2) {
  const { calm, paused } = useMotionState();
  const seen = useInView(ref, { amount });
  return seen && !calm && !paused;
}

/**
 * A clock in milliseconds that only advances while `running`.
 * Demonstrations derive everything they show from it, so pausing, skipping and replaying are exact.
 */
export function useClock(running: boolean, end: number, step = 40) {
  const [time, setTime] = useState(0);
  const finished = time >= end;
  useEffect(() => {
    if (!running || finished) return;
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      const passed = Math.min(now - last, 200);
      last = now;
      setTime((value) => Math.min(end, value + passed));
    }, step);
    return () => clearInterval(timer);
  }, [running, finished, end, step]);
  return [time, setTime] as const;
}

/** Size of an element, kept current */
export function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(() => setSize({ width: element.clientWidth, height: element.clientHeight }));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, size] as const;
}

/** Adds .is-offscreen so CSS loops rest while out of view */
export function useRest<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => element.classList.toggle("is-offscreen", !entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return ref;
}
