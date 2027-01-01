import { useRef, useState } from "react";
import { Check } from "@/components/ui/Icons";
import { cx } from "@/lib/cx";
import { useActive, useClock, useMotionState } from "@/lib/motion";

const TASKS = [
  { name: "Read the loan agreements", from: 0, to: 24 },
  { name: "List object sizes", from: 8, to: 36 },
  { name: "Draft the floor plan", from: 32, to: 58 },
  { name: "Write the wall labels", from: 40, to: 80 },
  { name: "Check against the budget", from: 60, to: 82 },
  { name: "Prepare a summary", from: 82, to: 99 },
];
const LOG = [
  { at: 0, text: "Started. Reading the agreements first, because they limit everything else." },
  { at: 24, text: "Two loans need a case with steady humidity. Added to the floor plan." },
  { at: 58, text: "Floor plan drafted. One case moved away from the south window." },
  { at: 78, text: "One question for you: can the lighting budget move? The rest can wait." },
  { at: 99, text: "Ready for your review. Nothing was booked or sent." },
];
const RUN = 14000;
const START = 13 * 60; // 1 pm
const SPAN = 4 * 60;

const clock = (share: number) => {
  const minutes = START + Math.round((share / 100) * SPAN / 5) * 5;
  return `${((Math.floor(minutes / 60) + 11) % 12) + 1}:${String(minutes % 60).padStart(2, "0")} pm`;
};

export function GoView() {
  const ref = useRef<HTMLDivElement>(null);
  const active = useActive(ref, 0.4);
  const { calm } = useMotionState();
  const [held, setHeld] = useState<number | null>(null);
  const [time] = useClock(active && held === null, RUN);
  const at = held ?? (calm ? 100 : (time / RUN) * 100);
  const entry = LOG.findLast((item) => item.at <= at) ?? LOG[0];

  return (
    <div ref={ref} className="flex h-full flex-col">
      <div className="relative flex-1 px-5 pt-7 pb-6 sm:px-7">
        <div className="flex items-baseline justify-between">
          <p className="text-[clamp(1.5rem,3vw,2rem)] leading-tight font-medium tracking-[-0.04em] tabular-nums">{clock(at)}</p>
          <p className="label text-quiet">{TASKS.filter(({ to }) => at >= to).length} of {TASKS.length} finished</p>
        </div>

        <div className="relative mt-6">
          {/* Hour lines */}
          <div aria-hidden="true" className="absolute inset-y-0 right-0 left-0 flex justify-between sm:left-[186px]">
            {[0, 1, 2, 3, 4].map((hour) => <span key={hour} className="w-px bg-[#1e1e1e]" />)}
          </div>
          <ol className="relative">
            {TASKS.map(({ name, from, to }) => {
              const share = Math.max(0, Math.min(1, (at - from) / (to - from)));
              const complete = share >= 1;
              return (
                <li key={name} className="py-1.5 sm:grid sm:grid-cols-[186px_1fr] sm:items-center sm:py-2">
                  <span className={cx("flex items-center gap-2 text-[0.8125rem] transition-colors duration-300", share > 0 ? "text-ink" : "text-quiet")}>
                    <span aria-hidden="true" className="grid size-3.5 place-items-center">{complete ? <Check className="size-3.5" /> : <span className={cx("size-1.5 rounded-full", share > 0 ? "bg-ink" : "bg-line-strong")} />}</span>{name}
                  </span>
                  <span aria-hidden="true" className="relative mt-1 block h-4 sm:mt-0 sm:h-[22px]">
                    <span className="absolute inset-y-0 overflow-hidden rounded-[3px] border border-line-strong bg-surface" style={{ left: `${from}%`, width: `${to - from}%` }}>
                      <span className={cx("block h-full origin-left transition-colors duration-500", complete ? "bg-[#8a8a8a]" : "bg-ink")} style={{ transform: `scaleX(${share})` }} />
                    </span>
                  </span>
                </li>
              );
            })}
          </ol>
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 left-[186px] max-sm:hidden"><span className="absolute -inset-y-1 w-px bg-white" style={{ left: `${at}%` }} /></div>
        </div>

        <label className="mt-4 block sm:ml-[186px]">
          <span className="sr-only">Move through the afternoon</span>
          <input type="range" min={0} max={100} step={0.5} value={at} aria-valuetext={clock(at)} onChange={(event) => setHeld(Number(event.target.value))} className="range -mx-[7px] block w-[calc(100%+14px)]!" style={{ ["--at" as string]: `${at}%` }} />
        </label>
      </div>

      <div className="border-t border-line bg-[#0a0a0a] px-5 py-4 sm:px-7">
        <p className="label text-quiet">Log, {clock(entry.at)}</p>
        <p key={entry.at} className="mt-1.5 min-h-[48px] animate-word text-[0.9375rem] leading-normal sm:min-h-0">{entry.text}</p>
      </div>
    </div>
  );
}
