import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";
import { useState } from "react";
import { ArrowLeft, ArrowRight } from "@/components/ui/Icons";
import { EASE, useMotionState } from "@/lib/motion";
import { Card, CardText } from "./Bento";

const SOURCES = [
  { type: "Acoustics primer", role: "Explains", before: "Fresh snow is mostly air. ", mark: "Its tiny pockets trap sound", after: " much as foam does in a recording studio." },
  { type: "Street recordings", role: "Adds", before: "Traffic thins out after a snowfall, so ", mark: "part of the hush is simply fewer cars", after: " on the road." },
  { type: "Weather notes", role: "Complicates", before: "Once snow melts and freezes again, ", mark: "its hard crust reflects sound", after: " and the effect reverses." },
  { type: "Listener diary", role: "Colors", before: "“I noticed the quiet ", mark: "before I noticed the cold", after: ", and stood at the window for a while.”" },
];

export function ResearchCard() {
  const { calm } = useMotionState();
  const [front, setFront] = useState(0);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const x = useSpring(pointerX, { stiffness: 120, damping: 20 });
  const y = useSpring(pointerY, { stiffness: 120, damping: 20 });
  const step = (by: number) => setFront((value) => (value + by + SOURCES.length) % SOURCES.length);

  return (
    <Card area="lg:col-span-5" delay={0.08} labelledBy="card-research" className="flex flex-col">
      <div
        className="relative flex flex-1 flex-col justify-end overflow-hidden bg-[linear-gradient(#0a0a0a,#101010)] px-5 pt-[112px] pb-6 sm:px-6"
        onPointerMove={(event) => {
          if (calm || event.pointerType !== "mouse") return;
          const box = event.currentTarget.getBoundingClientRect();
          pointerX.set((event.clientX - box.left) / box.width - 0.5);
          pointerY.set((event.clientY - box.top) / box.height - 0.5);
        }}
        onPointerLeave={() => { pointerX.set(0); pointerY.set(0); }}
      >
        <p className="absolute inset-x-5 top-5 text-[0.8125rem] text-quiet sm:inset-x-6">Why does a city sound different after snow?</p>
        <div className="relative h-[228px]">
          {SOURCES.map((source, i) => (
            <Sheet key={source.type} source={source} depth={(i - front + SOURCES.length) % SOURCES.length} x={x} y={y} onNext={() => step(1)} />
          ))}
        </div>
        <div className="mt-4 flex items-center justify-between">
          <p className="label text-quiet" aria-live="polite">Source {front + 1} of {SOURCES.length}<span className="sr-only">, {SOURCES[front].type}</span></p>
          <div className="-mr-2 flex">
            {[-1, 1].map((by) => (
              <button key={by} type="button" aria-label={by < 0 ? "Previous source" : "Next source"} onClick={() => step(by)} className="grid size-10 place-items-center rounded-md text-soft transition-colors hover:bg-control hover:text-ink">{by < 0 ? <ArrowLeft /> : <ArrowRight />}</button>
            ))}
          </div>
        </div>
      </div>
      <CardText id="card-research" title="Curiosity, amplified." className="border-t border-line p-5 sm:p-6">Research gathers sources that explain, add to and complicate each other, and keeps the exact words behind every claim.</CardText>
    </Card>
  );
}

function Sheet({ source, depth, x, y, onNext }: { source: (typeof SOURCES)[number]; depth: number; x: MotionValue<number>; y: MotionValue<number>; onNext: () => void }) {
  // Sheets further back move less, which is what reads as depth
  const moveX = useTransform(x, (value) => value * (22 - depth * 9));
  const moveY = useTransform(y, (value) => value * (12 - depth * 5));
  const isFront = depth === 0;
  return (
    <motion.div style={{ x: moveX, y: moveY, zIndex: 10 - depth }} className="absolute inset-0">
      <motion.div
        aria-hidden={!isFront}
        onClick={isFront ? onNext : undefined}
        initial={false}
        animate={{ y: depth * -17, scale: 1 - depth * 0.055, opacity: depth === 3 ? 0.45 : 1 }}
        transition={{ duration: 0.75, ease: EASE, delay: isFront ? 0 : 0.04 * depth }}
        className={`flex h-full origin-top flex-col rounded-md border p-4 sm:p-5 ${isFront ? "cursor-pointer border-[#4a4a4a] bg-[#191919] shadow-[0_18px_40px_-12px_#000]" : "border-line-strong bg-surface"}`}
      >
        <motion.div initial={false} animate={{ opacity: isFront ? 1 : 0 }} transition={{ duration: 0.35 }} className="flex h-full flex-col">
          <p className="flex items-center justify-between text-[0.8125rem]"><span className="font-medium">{source.type}</span><span className="label rounded-sm border border-line-strong px-1.5 py-0.5 text-soft">{source.role}</span></p>
          <p className="mt-4 text-[1.0625rem] leading-[1.5] tracking-[-0.012em] text-soft">
            {source.before}
            <motion.mark
              initial={false}
              animate={{ backgroundSize: isFront ? "100% 100%" : "0% 100%" }}
              transition={{ duration: 0.8, ease: EASE, delay: isFront ? 0.3 : 0 }}
              className="box-decoration-clone bg-transparent bg-[linear-gradient(#353535,#353535)] bg-no-repeat px-0.5 text-ink"
            >{source.mark}</motion.mark>
            {source.after}
          </p>
          <div aria-hidden="true" className="mt-auto space-y-2"><span className="block h-1 w-full rounded-full bg-line" /><span className="block h-1 w-3/5 rounded-full bg-line" /></div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
