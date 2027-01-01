import { motion } from "motion/react";
import { useRef, useState } from "react";
import { Mark } from "@/components/ui/Brand";
import { Segmented } from "@/components/ui/Segmented";
import { cx } from "@/lib/cx";
import { EASE, useSize } from "@/lib/motion";
import { Card, CardText } from "./Bento";
import { COMPOSITIONS, MOODS, type Mood } from "./compositions";

const SHEET_W = 128;
const SHEET_H = 160;
const REST = [{ x: -44, y: 14, r: -7 }, { x: 34, y: 2, r: 5 }, { x: -12, y: -10, r: -2 }, { x: 54, y: 20, r: 10 }];
const TILT = [-3, 2, -1.5, 3.5];

/** A folder in the spirit of Summit's, redrawn in silver. Its sheets redraw themselves to suit a mood. */
export function CreativeCard() {
  const [area, { width }] = useSize<HTMLDivElement>();
  const [open, setOpen] = useState(false);
  const [peek, setPeek] = useState(false);
  const [lifted, setLifted] = useState<number | null>(null);
  const [mood, setMood] = useState<Mood>("Quiet");
  const folder = useRef<HTMLButtonElement>(null);
  const narrow = width > 0 && width < 600;
  const spring = { type: "spring" as const, stiffness: 190, damping: 24 };

  const toggle = () => { setOpen(!open); setLifted(null); setPeek(false); };

  const pose = (i: number) => {
    if (!open) return { x: REST[i].x * (peek ? 1.25 : 1), y: REST[i].y - 58 - (peek ? 20 : 0), rotate: REST[i].r * (peek ? 1.3 : 1), scale: 0.92, opacity: 1 };
    if (lifted === i) return { x: 0, y: narrow ? -276 : -212, rotate: 0, scale: narrow ? 1.7 : 1.9, opacity: 1 };
    const fade = lifted === null ? 1 : 0.22;
    if (narrow) return { x: (i % 2 ? 1 : -1) * 72, y: -366 + Math.floor(i / 2) * 176, rotate: TILT[i] * 0.5, scale: 1, opacity: fade };
    const spread = Math.min(158, (width - 40) / 4);
    return { x: (i - 1.5) * spread, y: -218 + (i % 2 ? 10 : -6), rotate: TILT[i], scale: 1.06, opacity: fade };
  };

  return (
    <Card area="lg:col-span-12" labelledBy="card-creative" className="grid md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
      <div className="flex flex-col p-5 sm:p-6">
        <CardText id="card-creative" title="Give your ideas form.">Name a feeling and see it drawn four ways. Creative work in Sage starts from your direction, and stays open to change.</CardText>
        <div className="mt-6 md:mt-auto">
          <p className="mb-2 text-[0.8125rem] text-quiet">Mood</p>
          <Segmented label="Mood of the drawings" options={MOODS} value={mood} onChange={(value) => { setMood(value); setOpen(true); }} />
          <p className="mt-4 text-[0.8125rem] text-quiet" aria-live="polite">{!open ? "Open the folder to see the drawings." : lifted === null ? "Pick a drawing for a closer look." : `${COMPOSITIONS[lifted].name}, ${mood.toLowerCase()}. Select it again to put it back.`}</p>
        </div>
      </div>

      <div
        ref={area}
        onKeyDown={(event) => {
          if (event.key !== "Escape" || !open) return;
          if (lifted !== null) setLifted(null);
          else { setOpen(false); folder.current?.focus(); }
        }}
        className={cx("relative overflow-hidden border-line bg-[radial-gradient(ellipse_60%_70%_at_50%_58%,#1d1d1d,#0a0a0a)] transition-[height] duration-700 ease-sage max-md:border-t md:h-[380px] md:border-l", open && narrow ? "h-[520px]" : "h-[330px]")}
      >
        <motion.div
          className="absolute left-1/2 h-[168px] w-[236px] [perspective:900px]"
          initial={false}
          animate={{ x: "-50%", bottom: open ? (narrow ? -96 : -62) : 54 }}
          transition={spring}
          onPointerEnter={(event) => { if (event.pointerType === "mouse") setPeek(true); }}
          onPointerLeave={() => setPeek(false)}
        >
          {/* Back panel and tab */}
          <svg viewBox="0 0 236 186" aria-hidden="true" className="absolute -top-[18px] left-0 w-full"><defs><linearGradient id="folder-back" x2="0" y2="1"><stop stopColor="#a8a8a8" /><stop offset="1" stopColor="#6e6e6e" /></linearGradient></defs><path fill="url(#folder-back)" d="M0 12A12 12 0 0 1 12 0h62c7 0 10 3 14 9l3 4c3 4 6 5 11 5h122a12 12 0 0 1 12 12v144a12 12 0 0 1-12 12H12a12 12 0 0 1-12-12z" /></svg>

          {COMPOSITIONS.map(({ name, Art }, i) => (
            <motion.button
              key={name}
              type="button"
              inert={!open}
              aria-pressed={lifted === i}
              aria-label={`${name}, closer look`}
              onClick={() => setLifted(lifted === i ? null : i)}
              className="absolute top-1/2 left-1/2 overflow-hidden rounded-[5px] bg-[#222] shadow-[0_0_0_1px_rgb(255_255_255/0.1),0_10px_28px_-8px_#000]"
              style={{ width: SHEET_W, height: SHEET_H, marginLeft: -SHEET_W / 2, marginTop: -SHEET_H / 2 }}
              initial={false}
              animate={{ ...pose(i), zIndex: lifted === i ? 30 : open ? 20 : 2 + i }}
              whileHover={open && lifted === null ? { y: pose(i).y - 8 } : undefined}
              transition={{ ...spring, delay: open && lifted === null ? i * 0.045 : 0, opacity: { duration: 0.3 }, zIndex: { duration: 0, delay: open && lifted === null ? 0.16 : 0 } }}
            >
              <svg viewBox="0 0 120 150" className="size-full" aria-hidden="true"><Art mood={mood} /></svg>
            </motion.button>
          ))}

          {/* Front flap */}
          <motion.button
            ref={folder}
            type="button"
            aria-expanded={open}
            aria-label={open ? "Close the folder of drawings" : "Open the folder of drawings"}
            onClick={toggle}
            initial={false}
            animate={{ rotateX: open ? -42 : peek ? -20 : 0 }}
            transition={{ duration: 0.7, ease: EASE }}
            style={{ transformOrigin: "50% 100%", zIndex: 10 }}
            className="absolute inset-x-0 bottom-0 h-[134px] rounded-[12px] bg-[linear-gradient(165deg,#fff,#d9d9d9_45%,#a9a9a9)] text-[#111] shadow-[inset_0_1px_0_#fff,0_-6px_24px_-8px_rgb(0_0_0/0.6)]"
          >
            <span className="absolute inset-x-4 bottom-3.5 flex items-center justify-between"><Mark className="size-5" /><span className="label">Drawings</span></span>
          </motion.button>
        </motion.div>
      </div>
    </Card>
  );
}
