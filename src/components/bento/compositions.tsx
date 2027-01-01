import { motion } from "motion/react";
import { EASE } from "@/lib/motion";

export const MOODS = ["Quiet", "Tense", "Playful"] as const;
export type Mood = (typeof MOODS)[number];

const settle = (delay = 0) => ({ duration: 0.95, ease: EASE, delay });

/* Four small drawings. Each has one set of parts and three arrangements, so a change of mood moves the parts. */

const SUN = { Quiet: [60, 92, 20], Tense: [88, 46, 34], Playful: [38, 44, 28] } as const;
const BARS = {
  Quiet: [[14, 112, 92, 1.5], [14, 118, 92, 1.5], [14, 124, 92, 1.5], [14, 130, 92, 1.5], [14, 136, 92, 1.5]],
  Tense: [[8, 92, 104, 12], [8, 107, 84, 9], [8, 119, 62, 7], [8, 129, 40, 5], [8, 137, 20, 3]],
  Playful: [[14, 88, 8, 50], [32, 104, 8, 34], [50, 78, 8, 60], [68, 112, 8, 26], [86, 94, 8, 44]],
} as const;

function Poster({ mood }: { mood: Mood }) {
  const [cx, cy, r] = SUN[mood];
  return (
    <>
      <rect width="120" height="150" fill="#f2f2f2" />
      <motion.circle initial={false} animate={{ cx, cy, r }} transition={settle()} fill="#111" />
      {BARS[mood].map(([x, y, width, height], i) => (
        <motion.rect key={i} initial={false} animate={{ attrX: x, attrY: y, width, height }} transition={settle(i * 0.05)} fill="#111" />
      ))}
    </>
  );
}

const SLIDE = { Quiet: 0, Tense: 26, Playful: 12 } as const;
function Rings({ mood }: { mood: Mood }) {
  return (
    <>
      <rect width="120" height="150" fill="#101010" />
      {[10, 19, 28, 37, 46].map((r, i) => {
        const slide = SLIDE[mood] * (mood === "Playful" ? (i % 2 ? 1 : -1) : 1);
        return (
          <g key={r} fill="none" stroke={i % 2 ? "#8d8d8d" : "#f2f2f2"} strokeWidth="3.4">
            <motion.path d={`M${60 - r} 74a${r} ${r} 0 0 1 ${2 * r} 0`} initial={false} animate={{ x: -slide / 2 }} transition={settle(i * 0.05)} />
            <motion.path d={`M${60 - r} 76a${r} ${r} 0 0 0 ${2 * r} 0`} initial={false} animate={{ x: slide / 2 }} transition={settle(i * 0.05)} />
          </g>
        );
      })}
    </>
  );
}

const TILES = Array.from({ length: 30 }, (_, i) => ({ column: i % 5, row: Math.floor(i / 5), noise: Math.abs(Math.sin(i * 91.7) * 1000) % 1 }));
function Tiles({ mood }: { mood: Mood }) {
  return (
    <>
      <rect width="120" height="150" fill="#bdbdbd" />
      {TILES.map(({ column, row, noise }, i) => {
        const pose = mood === "Quiet" ? { scale: 0.42, rotate: 0 }
          : mood === "Tense" ? { scale: 0.25 + ((column + row) / 9) * 0.95, rotate: 45 }
          : { scale: 0.4 + noise * 0.75, rotate: Math.round(noise * 8) * 45 };
        return <motion.rect key={i} x={14 + column * 19} y={19 + row * 19} width="16" height="16" rx={1} fill={i === 12 ? "#fff" : "#151515"} initial={false} animate={pose} transition={settle((column + row) * 0.022)} />;
      })}
    </>
  );
}

const wave = (mood: Mood, line: number) => {
  const points = Array.from({ length: 13 }, (_, i) => {
    const x = i * 10;
    const swell = Math.exp(-(((i - 6) / 2.6) ** 2));
    const y = mood === "Quiet" ? Math.sin(i * 0.5 + line * 0.25) * 2.2
      : mood === "Tense" ? -swell * (i % 2 ? 30 : 9) * (1 - line / 14)
      : Math.sin(i * 1.05 + line * 0.7) * 8 * (0.5 + swell);
    return `${x} ${(28 + line * 10.5 + y).toFixed(1)}`;
  });
  return `M${points.join("L")}`;
};
function Waves({ mood }: { mood: Mood }) {
  return (
    <>
      <rect width="120" height="150" fill="#fafafa" />
      {Array.from({ length: 11 }, (_, line) => (
        <motion.path key={line} initial={false} animate={{ d: wave(mood, line) }} transition={settle(line * 0.025)} fill="#fafafa" stroke="#111" strokeWidth="1.3" strokeLinejoin="round" />
      ))}
    </>
  );
}

export const COMPOSITIONS = [
  { name: "Poster", Art: Poster },
  { name: "Emblem", Art: Rings },
  { name: "Pattern", Art: Tiles },
  { name: "Score", Art: Waves },
];
