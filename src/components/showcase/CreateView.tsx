import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { EASE } from "@/lib/motion";

const TONES = ["Spare", "Warm", "Vivid"];
const LENGTHS = ["A line", "A paragraph", "A page"];

/* Plain strings stay put. Arrays hold one wording for each tone. */
const DRAFT: (string | [string, string, string])[][] = [
  [
    ["The radio still works.", "My grandmother’s radio still works, if you are patient with it.", "My grandmother’s radio wakes slowly, humming like a kettle about to speak."],
  ],
  [
    ["It takes a minute.", "It takes a minute to warm up,", "First the dial glows amber,"],
    ["She used the time.", "and she used that minute to sit down.", "and by the time a voice arrived she was already in her chair."],
    "This exhibition is about that minute.",
  ],
  [
    ["Forty objects, each slow in its own way.", "We have gathered forty objects that ask for the same patience.", "Forty stubborn, beautiful things are waiting here, and none of them will hurry for you."],
    ["Take your time.", "Stay with them as long as you like.", "Let them make you late."],
  ],
];
const NOTES = ["Short sentences, no adjectives.", "Adds the person behind the object.", "Leads with sound and light."];

export function CreateView() {
  const [tone, setTone] = useState(1);
  const [length, setLength] = useState(1);
  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-1 justify-center overflow-hidden bg-[#101010] px-4 pt-7 sm:px-10 sm:pt-10">
        <motion.div layout className="h-full w-full max-w-[580px] rounded-t-md bg-[#f3f3f3] px-6 pt-7 pb-8 text-[#111] shadow-[0_-10px_50px_-10px_#000] sm:px-10 sm:pt-9">
          <motion.p layout="position" className="text-[0.8125rem] text-[#666]">Welcome letter, draft</motion.p>
          <div className="mt-4 min-h-[250px] sm:min-h-0 space-y-3.5 text-[clamp(1.0625rem,1.9vw,1.3125rem)] leading-[1.42] tracking-[-0.02em]" aria-live="polite">
            <AnimatePresence initial={false} mode="popLayout">
              {DRAFT.slice(0, length + 1).map((paragraph, p) => (
                <motion.p key={p} layout="position" initial={{ opacity: 0, y: 10, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, filter: "blur(6px)", transition: { duration: 0.2 } }} transition={{ duration: 0.6, ease: EASE, delay: p * 0.04 }}>
                  {paragraph.map((part, i) => typeof part === "string"
                    ? <span key={i} className="bg-[#dedede] box-decoration-clone px-0.5">{part} </span>
                    : <motion.span key={`${i}-${tone}`} initial={{ opacity: 0, filter: "blur(7px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} transition={{ duration: 0.65, ease: EASE, delay: (p + i) * 0.07 }}>{part[tone]} </motion.span>)}
                </motion.p>
              ))}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      <div className="relative z-1 grid gap-x-10 gap-y-3 border-t border-line bg-[#0a0a0a] px-5 py-4 sm:grid-cols-2 sm:px-7">
        <Slider label="Tone" names={TONES} value={tone} onChange={setTone} />
        <Slider label="Length" names={LENGTHS} value={length} onChange={setLength} />
        <p className="text-[0.8125rem] text-quiet sm:col-span-2">{NOTES[tone]}{length > 0 && " The shaded line is locked, so it never changes."}</p>
      </div>
    </div>
  );
}

function Slider({ label, names, value, onChange }: { label: string; names: string[]; value: number; onChange: (value: number) => void }) {
  return (
    <label className="block">
      <span className="flex justify-between text-[0.8125rem]"><span className="text-soft">{label}</span><span className="font-medium">{names[value]}</span></span>
      <input type="range" min={0} max={names.length - 1} step={1} value={value} aria-valuetext={names[value]} onChange={(event) => onChange(Number(event.target.value))} className="range mt-1 block" style={{ ["--at" as string]: `${(value / (names.length - 1)) * 100}%` }} />
    </label>
  );
}
