import { motion } from "motion/react";
import { EASE } from "@/lib/motion";

const draw = (delay: number, duration = 0.9) => ({
  initial: { pathLength: 0, opacity: 0 },
  animate: { pathLength: 1, opacity: 1 },
  transition: { duration, ease: EASE, delay, opacity: { duration: 0.2, delay } },
});

const plate = "rounded-md border border-line bg-[#0a0a0a]";

/* Nine wedge stones of a round arch */
const STONES = Array.from({ length: 9 }, (_, i) => {
  const at = (radius: number, step: number) => {
    const angle = Math.PI - (step / 9) * Math.PI;
    return `${(200 + radius * Math.cos(angle)).toFixed(1)} ${(112 - radius * Math.sin(angle)).toFixed(1)}`;
  };
  return `M${at(66, i)}L${at(92, i)}A92 92 0 0 1 ${at(92, i + 1)}L${at(66, i + 1)}A66 66 0 0 0 ${at(66, i)}Z`;
});

export function ArchFigure() {
  return (
    <figure className={`${plate} px-3 pt-2 pb-1`}>
      <svg viewBox="0 0 400 134" role="img" aria-label="A stone arch. Weight from above splits at the keystone and runs down both sides to the ground." className="mx-auto w-full max-w-[420px]">
        <path d="M70 112h330M0 112h70" stroke="#383838" />
        {STONES.map((d, i) => (
          <motion.path key={i} d={d} fill={i === 4 ? "#f5f5f5" : "#1a1a1a"} stroke={i === 4 ? "#f5f5f5" : "#565656"} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4, delay: 0.1 + Math.abs(i - 4) * 0.07 }} />
        ))}
        <motion.path d="M197 33C152 34 121 66 121 110M203 33c45 1 76 33 76 77" fill="none" stroke="#a1a1a1" strokeWidth="1.5" strokeDasharray="4 4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 0.5 }} style={{ animation: "march 1.2s linear infinite" }} />
        <motion.path d="M200 2v13m-4-5 4 5 4-5" fill="none" stroke="#f5f5f5" strokeWidth="1.5" {...draw(0.4, 0.5)} />
        <g className="fill-quiet font-mono text-[10px]">
          <text x="210" y="10">weight</text>
          <text x="304" y="66">squeeze</text>
          <text x="6" y="126">ground</text>
        </g>
      </svg>
    </figure>
  );
}

const ROUTES = [
  { name: "Keep patching", marks: [3, 3, 0] },
  { name: "Full rewrite", marks: [0, 1, 3] },
  { name: "Replace in slices", marks: [2, 3, 2] },
];
const ASPECTS = ["Early progress", "Easy to undo", "Clears the mess"];

export function MatrixFigure() {
  return (
    <div className={`${plate} overflow-hidden`}>
      <table className="w-full text-left text-[0.8125rem]">
        <thead>
          <tr className="label text-quiet">
            <th className="px-3 py-2 font-normal"><span className="sr-only">Route</span></th>
            {ASPECTS.map((aspect) => <th key={aspect} className="px-2 py-2 align-bottom font-normal">{aspect}</th>)}
          </tr>
        </thead>
        <tbody>
          {ROUTES.map(({ name, marks }, row) => (
            <motion.tr key={name} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.12 * row, duration: 0.5 }} className={`border-t border-line ${row === 2 ? "bg-control text-ink" : "text-soft"}`}>
              <th scope="row" className="px-3 py-2 font-medium">{name}</th>
              {marks.map((mark, i) => (
                <td key={i} className="px-2 py-2">
                  <span className="sr-only">{mark} out of 3</span>
                  <span aria-hidden="true" className="flex gap-[3px]">
                    {[0, 1, 2].map((pip) => (
                      <motion.span key={pip} className={`h-3 w-[5px] rounded-[1px] ${pip < mark ? "bg-ink" : "bg-[#2e2e2e]"}`} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.45, ease: EASE, delay: 0.2 + row * 0.12 + i * 0.06 + pip * 0.04 }} />
                    ))}
                  </span>
                </td>
              ))}
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const PARTS = [
  { name: "The radio story", minutes: 1.5, shade: "#3a3a3a" },
  { name: "Attention is a budget", minutes: 2.5, shade: "#f5f5f5" },
  { name: "What quietly spends it", minutes: 3, shade: "#a1a1a1" },
  { name: "Small refunds", minutes: 2, shade: "#6a6a6a" },
  { name: "Land it", minutes: 1, shade: "#3a3a3a" },
];

export function TalkFigure() {
  return (
    <div className={`${plate} p-3`}>
      <div aria-hidden="true" className="flex h-7 gap-[3px]">
        {PARTS.map(({ name, minutes, shade }, i) => (
          <motion.span key={name} className="origin-left rounded-[2px]" style={{ flexGrow: minutes, background: shade }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.7, ease: EASE, delay: i * 0.1 }} />
        ))}
      </div>
      <ol className="mt-2.5 grid gap-x-6 text-[0.8125rem] sm:grid-cols-2">
        {PARTS.map(({ name, minutes, shade }) => (
          <li key={name} className="flex items-center gap-2 py-[3px]">
            <span aria-hidden="true" className="size-2 rounded-[1px]" style={{ background: shade }} />
            <span className="text-[#d4d4d4]">{name}</span>
            <span className="label ml-auto text-quiet">{minutes} min</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
