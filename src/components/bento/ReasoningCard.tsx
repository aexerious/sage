import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Segmented } from "@/components/ui/Segmented";
import { cx } from "@/lib/cx";
import { EASE, useActive, useMotionState, useSize } from "@/lib/motion";
import { Card, CardText } from "./Bento";

const DEPTHS = ["Glance", "Consider", "Examine"] as const;
const CONCLUSIONS = [
  "Yes. People keep asking for it.",
  "Maybe. The demand is real, but so is the cost of staffing it.",
  "Try it during exam weeks. That is when people would come, the night buses run, and the cost is small enough to learn from.",
];

interface Node { id: string; text: string; level: 0 | 1 | 2; branch: number; x: number; y: number; w: number; px: number; py: number; pw: number }

/* x, y, w: wide layout, left edge and center line. px, py, pw: narrow layout, center and top. All are shares of the area. */
const NODES: Node[] = [
  { id: "q", text: "Should the library stay open all night?", level: 0, branch: -1, x: 0.035, y: 0.5, w: 0.235, px: 0.5, py: 0.08, pw: 0.86 },
  { id: "a", text: "Who would come?", level: 1, branch: 0, x: 0.36, y: 0.185, w: 0.215, px: 0.18, py: 0.4, pw: 0.3 },
  { id: "b", text: "What does it cost?", level: 1, branch: 1, x: 0.36, y: 0.5, w: 0.215, px: 0.5, py: 0.4, pw: 0.3 },
  { id: "c", text: "How do they get home?", level: 1, branch: 2, x: 0.36, y: 0.815, w: 0.215, px: 0.82, py: 0.4, pw: 0.3 },
  { id: "a1", text: "Exam timetable", level: 2, branch: 0, x: 0.665, y: 0.09, w: 0.215, px: 0.1, py: 0.72, pw: 0 },
  { id: "a2", text: "Evening door counts", level: 2, branch: 0, x: 0.665, y: 0.295, w: 0.215, px: 0.27, py: 0.72, pw: 0 },
  { id: "b1", text: "Two night staff", level: 2, branch: 1, x: 0.665, y: 0.5, w: 0.215, px: 0.5, py: 0.72, pw: 0 },
  { id: "c1", text: "Night bus routes", level: 2, branch: 2, x: 0.665, y: 0.705, w: 0.215, px: 0.73, py: 0.72, pw: 0 },
  { id: "c2", text: "Walking distance", level: 2, branch: 2, x: 0.665, y: 0.91, w: 0.215, px: 0.9, py: 0.72, pw: 0 },
];
const END = { x: 0.955, y: 0.5, px: 0.5, py: 0.95 };

export function ReasoningCard() {
  const [area, { width, height }] = useSize<HTMLDivElement>();
  const active = useActive(area, 0.5);
  const { calm } = useMotionState();
  const touched = useRef(false);
  const [depth, setDepth] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const level = calm && !touched.current ? 2 : depth;

  // Goes deeper once by itself, unless the visitor takes over
  useEffect(() => {
    if (!active || touched.current || depth === 2) return;
    const timer = setTimeout(() => { if (!touched.current) setDepth(depth + 1); }, depth ? 2600 : 1500);
    return () => clearTimeout(timer);
  }, [active, depth]);

  const narrow = width > 0 && width < 520;
  const shown = NODES.filter((node) => node.level <= level);
  const out = (node: Node) => narrow ? [node.px * width, node.py * height] : [(node.x + node.w) * width - 2, node.y * height];
  const into = (node: Node) => narrow ? [node.px * width, node.py * height] : [node.x * width + 2, node.y * height];
  const end = narrow ? [END.px * width, END.py * height] : [END.x * width, END.y * height];
  const curve = ([x1, y1]: number[], [x2, y2]: number[]) => narrow
    ? `M${x1} ${y1}C${x1} ${(y1 + y2) / 2} ${x2} ${(y1 + y2) / 2} ${x2} ${y2}`
    : `M${x1} ${y1}C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}`;

  const edges = shown.flatMap((node) => {
    const parent = node.level === 1 ? NODES[0] : node.level === 2 ? NODES[1 + node.branch] : null;
    const list = parent ? [{ key: `${parent.id}-${node.id}`, d: curve(out(parent), into(node)), branch: node.branch, level: node.level }] : [];
    if (node.level === level) list.push({ key: `${node.id}-end`, d: curve(out(node), end), branch: node.branch, level: (node.level + 1) as 1 | 2 });
    return list;
  });

  return (
    <Card area="lg:col-span-7" labelledBy="card-reasoning" className="flex flex-col">
      <div className="flex flex-wrap items-start justify-between gap-4 p-5 sm:flex-nowrap sm:p-6">
        <CardText id="card-reasoning" title="Go beyond the obvious.">Advanced reasoning splits a hard question into smaller ones, then lets the evidence change the answer.</CardText>
        <Segmented label="Reasoning depth" options={DEPTHS} value={DEPTHS[level]} onChange={(value) => { touched.current = true; setDepth(DEPTHS.indexOf(value)); }} />
      </div>

      <div ref={area} className="relative min-h-[290px] flex-1" aria-hidden="true">
        {width > 0 && (
          <svg className="absolute inset-0 size-full" fill="none">
            <AnimatePresence>
              {edges.map(({ key, d, branch, level: step }, i) => {
                const lit = hovered !== null && (hovered === -1 || branch === hovered);
                return (
                  <motion.g key={key} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.2 } }}>
                    <motion.path d={d} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, ease: EASE, delay: step * 0.1 }} stroke={lit ? "#a1a1a1" : "#333"} className="transition-[stroke] duration-300" />
                    {!calm && <path d={d} pathLength={1} stroke="#fff" strokeWidth="1.25" strokeLinecap="round" strokeDasharray="0.1 3" strokeOpacity={lit ? 1 : 0.65} style={{ animation: "pulse-line 4.4s linear infinite", animationDelay: `${(step * 1.1 + (i % 4) * 0.35).toFixed(2)}s` }} strokeDashoffset="0.12" />}
                  </motion.g>
                );
              })}
            </AnimatePresence>
          </svg>
        )}
        {width > 0 && (
          <AnimatePresence>
            {shown.map((node, i) => {
              const dot = narrow && node.level === 2;
              const w = narrow ? node.pw : node.w;
              return (
                <motion.div
                  key={node.id}
                  onPointerEnter={() => setHovered(node.branch)}
                  onPointerLeave={() => setHovered(null)}
                  className={cx("absolute -translate-y-1/2", narrow && "-translate-x-1/2")}
                  style={{ left: `${(narrow ? node.px : node.x) * 100}%`, top: `${(narrow ? node.py : node.y) * 100}%`, width: dot ? "auto" : `${w * 100}%` }}
                >
                  <motion.div
                    initial={{ opacity: 0, scale: 0.94, filter: "blur(6px)" }}
                    animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                    exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.2 } }}
                    transition={{ duration: 0.6, ease: EASE, delay: 0.12 + (i % 5) * 0.07 }}
                    className={dot
                      ? "size-2 rounded-full bg-ink ring-4 ring-raised"
                      : cx("flex min-h-8 items-center rounded-md border px-2.5 py-1.5 text-[0.78rem] leading-tight transition-colors duration-300",
                        node.level === 0 ? "border-white bg-ink font-medium text-void" : hovered === node.branch ? "border-[#6a6a6a] bg-control text-ink" : "border-line-strong bg-surface text-[#d0d0d0]",
                        narrow && "justify-center px-1 text-center")}
                  >
                    {!dot && node.text}
                  </motion.div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
        <span className="absolute size-2.5 -translate-1/2 rounded-full bg-white shadow-[0_0_0_4px_#0d0d0d,0_0_0_5px_#565656]" style={{ left: `${(narrow ? END.px : END.x) * 100}%`, top: `${(narrow ? END.py : END.y) * 100}%` }} />
      </div>

      <div className="mt-5 grid min-h-[92px] border-t border-line bg-[#0a0a0a] px-5 py-4 sm:min-h-[76px] sm:px-6" aria-live="polite">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.p
            key={level}
            className="col-start-1 row-start-1 self-center text-[0.9375rem] leading-snug"
            initial={{ opacity: 0, y: 8, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, filter: "blur(6px)", transition: { duration: 0.2 } }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.25 }}
          >
            <span className="label mr-3 text-quiet">Answer</span>{CONCLUSIONS[level]}
          </motion.p>
        </AnimatePresence>
      </div>
    </Card>
  );
}
