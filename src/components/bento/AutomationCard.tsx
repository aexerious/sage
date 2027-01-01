import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Check, Replay } from "@/components/ui/Icons";
import { Button } from "@/components/ui/Button";
import { cx } from "@/lib/cx";
import { EASE, useActive, useMotionState, useSize } from "@/lib/motion";
import { Card, CardText } from "./Bento";

/* stage: when it runs. Two stages share a moment, because they run side by side. */
const NODES = [
  { text: "Friday, 4\u00a0pm", stage: 0, x: 0.08, y: 0.44 },
  { text: "Gather notes", stage: 1, x: 0.29, y: 0.17 },
  { text: "Check tasks", stage: 1, x: 0.29, y: 0.71 },
  { text: "Draft update", stage: 2, x: 0.5, y: 0.44 },
  { text: "Your review", stage: 3, x: 0.71, y: 0.44 },
  { text: "Send", stage: 4, x: 0.92, y: 0.44 },
];
const EDGES = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [4, 5]];
const REVIEW = 3;
const DONE = 5;
const STATUS = ["Starting", "Gathering, side by side", "Drafting the update", "Waiting for you", "Sending", "Sent, with your approval"];

export function AutomationCard() {
  const [area, { width, height }] = useSize<HTMLDivElement>();
  const active = useActive(area, 0.6);
  const { calm } = useMotionState();
  const started = useRef(false);
  const [stage, setStage] = useState(0);
  const now = calm && !started.current ? REVIEW : stage;

  // Moves along by itself, but always stops at the review
  useEffect(() => {
    if ((!active && !calm) || now === REVIEW || now === DONE) return;
    const timer = setTimeout(() => setStage(now + 1), calm ? 300 : now === 0 ? 900 : 1700);
    return () => clearTimeout(timer);
  }, [active, calm, now]);

  const go = (next: number) => { started.current = true; setStage(next); };

  return (
    <Card area="lg:col-span-8" delay={0.08} labelledBy="card-automation" className="grid md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
      <div className="flex flex-col p-5 sm:p-6">
        <CardText id="card-automation" title="Less repetition. More possibility.">Hand over the steps you repeat every week. Keep the one that needs your judgment.</CardText>
        <div className="mt-6 flex min-h-9 items-center md:mt-auto">
          {now === DONE
            ? <Button look="quiet" size="sm" onClick={() => go(0)}><Replay className="size-3.5" />Run it again</Button>
            : <Button size="sm" disabled={now !== REVIEW} onClick={() => go(REVIEW + 1)} className="disabled:bg-control disabled:text-quiet">Approve and send</Button>}
        </div>
      </div>

      <div className="flex flex-col border-line max-md:border-t md:border-l">
        <div ref={area} className="relative min-h-[212px] flex-1 bg-[radial-gradient(circle,#232323_1px,transparent_1.2px)] bg-[size:18px_18px]">
          {width > 0 && (
            <svg className="absolute inset-0 size-full" fill="none" aria-hidden="true">
              {EDGES.map(([from, to]) => {
                const a = NODES[from], b = NODES[to];
                const [x1, y1, x2, y2] = [a.x * width, a.y * height, b.x * width, b.y * height];
                const mid = (x1 + x2) / 2;
                const d = `M${x1} ${y1}C${mid} ${y1} ${mid} ${y2} ${x2} ${y2}`;
                const passed = now > a.stage;
                const flowing = now === b.stage && now !== DONE;
                return (
                  <g key={`${from}-${to}`}>
                    <path d={d} stroke="#383838" strokeDasharray="3 3" style={{ animation: "march 1.6s linear infinite" }} />
                    <motion.path d={d} stroke="#f5f5f5" strokeWidth="1.25" initial={false} animate={{ pathLength: passed ? 1 : 0, opacity: passed ? (flowing ? 1 : 0.55) : 0 }} transition={{ duration: 0.9, ease: EASE }} />
                  </g>
                );
              })}
            </svg>
          )}
          <ol>
            {NODES.map(({ text, stage: own, x, y }) => {
              const complete = now > own;
              const running = now === own;
              const waiting = running && own === REVIEW;
              return (
                <li key={text} className="absolute flex w-[72px] -translate-x-1/2 -translate-y-[20px] flex-col items-center gap-1.5 text-center" style={{ left: `${x * 100}%`, top: `${y * 100}%` }}>
                  <span className={cx("relative grid size-10 place-items-center rounded-full border transition-colors duration-500", complete ? "border-ink bg-ink text-void" : waiting ? "border-ink bg-surface" : "border-line-strong bg-surface")}>
                    {complete ? <Check /> : <span className={cx("size-1.5 rounded-full transition-colors", running ? "bg-ink" : "bg-faint")} />}
                    {running && !waiting && !calm && (
                      <svg viewBox="0 0 40 40" className="absolute -inset-px size-10 -rotate-90" fill="none" aria-hidden="true">
                        <motion.circle key={now} cx="20" cy="20" r="19.4" stroke="#fff" strokeWidth="1.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: own === 0 ? 0.9 : 1.6, ease: "linear" }} />
                      </svg>
                    )}
                    {waiting && <span className="absolute inset-0 rounded-full border border-ink" style={{ animation: "halo 2.4s cubic-bezier(0.22,1,0.36,1) infinite" }} />}
                  </span>
                  <span className={cx("rounded-sm bg-raised px-1 text-[0.75rem] leading-tight transition-colors duration-500", complete || running ? "text-ink" : "text-quiet")}>{text}</span>
                </li>
              );
            })}
          </ol>
        </div>
        <p className="label flex h-9 items-center justify-between border-t border-line bg-[#0a0a0a] px-3.5 text-quiet"><span aria-live="polite" className={now === REVIEW || now === DONE ? "text-ink" : undefined}>{STATUS[now]}</span><span>Simulated</span></p>
      </div>
    </Card>
  );
}
