import { useEffect, useRef, useState } from "react";
import { Check, Replay } from "@/components/ui/Icons";
import { cx } from "@/lib/cx";
import { tokenize, type Role, type Token } from "@/lib/highlight";
import { useActive, useClock, useMotionState } from "@/lib/motion";
import { Card, CardText } from "./Bento";

const FILES = [
  {
    name: "group.ts",
    code: `type Note = { text: string; theme: string };

// Groups notes by theme, in the order they were written
export function groupByTheme(notes: Note[]) {
  const groups = new Map<string, Note[]>();

  for (const note of notes) {
    const group = groups.get(note.theme) ?? [];
    groups.set(note.theme, [...group, note]);
  }

  return groups;
}`,
  },
  {
    name: "group.test.ts",
    code: `import { expect, test } from "vitest";
import { groupByTheme } from "./group";

const rain = { text: "Rain on the roof", theme: "sound" };
const lamp = { text: "One lamp left on", theme: "light" };
const train = { text: "A late train", theme: "sound" };

test("keeps notes in order", () => {
  const groups = groupByTheme([rain, lamp, train]);
  expect(groups.get("sound")).toEqual([rain, train]);
});`,
  },
];

/* Syntax colours after VS Code's Dark+. They belong to the code alone, so they stay out of the site's palette */
const COLOURS: Record<Role, string | undefined> = {
  keyword: "text-[#569CD6] font-medium",
  control: "text-[#C586C0] font-medium",
  string: "text-[#CE9178]",
  function: "text-[#DCDCAA]",
  variable: "text-[#9CDCFE]",
  constant: "text-[#4FC1FF]",
  comment: "text-[#6A9955] italic",
  number: "text-[#B5CEA8]",
  type: "text-[#4EC9B0]",
  punctuation: "text-[#D4D4D4]",
  space: undefined,
};
const TOKENS = FILES.map(({ code }) => tokenize(code));

/** The first `length` characters. Colours come from the finished file, so nothing changes colour while it is typed */
function Highlighted({ tokens, length }: { tokens: Token[]; length: number }) {
  const parts = [];
  let at = 0;
  for (const { text, role } of tokens) {
    if (at >= length) break;
    const shown = text.slice(0, length - at);
    parts.push(role === "space" ? shown : <span key={at} className={COLOURS[role]}>{shown}</span>);
    at += text.length;
  }
  return parts;
}

const RATE = 62; // characters a second
const FIRST = (FILES[0].code.length / RATE) * 1000;
const PAUSE = 900;
const SECOND = (FILES[1].code.length / RATE) * 1000;
const CHECK = 1300;
const END = FIRST + PAUSE + SECOND + CHECK;

export function CodingCard() {
  const ref = useRef<HTMLDivElement>(null);
  const active = useActive(ref, 0.5);
  const { calm } = useMotionState();
  const [time, setTime] = useClock(active, END, 32);
  const [picked, setPicked] = useState<number | null>(null);
  const view = useRef<HTMLPreElement>(null);

  const now = calm ? END : time;
  const writing = now < FIRST + PAUSE ? 0 : 1;
  const tab = picked ?? writing;
  const typed = tab === 0 ? (now / 1000) * RATE : ((now - FIRST - PAUSE) / 1000) * RATE;
  const code = FILES[tab].code.slice(0, Math.max(0, Math.floor(typed)));
  const typing = tab === writing && now < FIRST + PAUSE + SECOND && !calm;
  const done = now >= END;
  const stages = [
    { name: "Read the request", done: now > 400 },
    { name: "Write the function", done: now >= FIRST },
    { name: "Write a test", done: now >= FIRST + PAUSE + SECOND },
    { name: "Run the check", done },
  ];
  const current = stages.findIndex((stage) => !stage.done);

  useEffect(() => { if (view.current && typing) view.current.scrollTop = view.current.scrollHeight; }, [code, typing]);

  return (
    <Card area="lg:col-span-8" delay={0.08} labelledBy="card-coding" className="flex flex-col md:grid md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
      <div className="flex flex-col p-5 sm:p-6">
        <CardText id="card-coding" title="From idea to implementation.">Say what the code should do. Sage writes it, tests it, and shows you each step.</CardText>
        <ol className="mt-6 md:mt-auto md:pt-6">
          {stages.map((stage, i) => (
            <li key={stage.name} className={cx("flex items-center gap-2.5 border-t border-line py-2 text-[0.8125rem] transition-colors duration-500", stage.done || i === current ? "text-ink" : "text-quiet")}>
              <span aria-hidden="true" className="grid size-3.5 place-items-center">
                {stage.done ? <Check className="size-3.5" /> : <span className={cx("size-1.5 rounded-full", i === current ? "animate-caret bg-ink" : "bg-line-strong")} />}
              </span>
              {stage.name}
            </li>
          ))}
        </ol>
      </div>

      <div ref={ref} className="flex min-w-0 flex-col border-line bg-[#0a0a0a] max-md:border-t md:border-l">
        <div className="flex h-10 items-stretch border-b border-line pr-1">
          <div role="tablist" aria-label="Files" className="flex">
            {FILES.map(({ name }, i) => (
              <button
                key={name}
                role="tab"
                id={`file-${i}`}
                aria-selected={tab === i}
                aria-controls="code-view"
                tabIndex={tab === i ? 0 : -1}
                onClick={() => setPicked(i)}
                onKeyDown={(event) => {
                  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
                  setPicked(1 - i);
                  document.getElementById(`file-${1 - i}`)?.focus();
                }}
                className={cx("label relative border-r border-line px-3.5 transition-colors focus-visible:outline-offset-[-3px]", tab === i ? "bg-raised text-ink after:absolute after:inset-x-0 after:top-0 after:h-px after:bg-ink" : "text-quiet hover:text-ink")}
              >{name}</button>
            ))}
          </div>
          {!calm && <button type="button" aria-label="Replay the coding demonstration" title="Replay" onClick={() => { setPicked(null); setTime(0); }} className="ml-auto grid w-9 place-items-center rounded-md text-quiet transition-colors hover:text-ink"><Replay className="size-3.5" /></button>}
        </div>

        <pre ref={view} id="code-view" role="tabpanel" aria-labelledby={`file-${tab}`} tabIndex={0} className="scroll-thin h-[300px] flex-[1_0_300px] overflow-auto py-4 font-mono text-[0.78rem] leading-[1.68] tracking-[-0.01em] text-[#d6d6d6] focus-visible:outline-offset-[-3px]">
          <code className="flex min-w-max">
            <span aria-hidden="true" className="w-11 shrink-0 pr-4 text-right whitespace-pre text-[#737373] select-none">{code.split("\n").map((_, i) => i + 1).join("\n")}</span>
            <span className="pr-5 whitespace-pre"><Highlighted tokens={TOKENS[tab]} length={code.length} />{typing && <span className="inline-block h-[1.15em] w-[1.5px] animate-caret bg-white align-[-0.2em]" />}</span>
          </code>
        </pre>

        <div className="label flex h-9 items-center gap-2 border-t border-line px-3.5 text-quiet">
          <span className="relative h-0.5 w-16 overflow-hidden rounded-full bg-line-strong"><span className="absolute inset-0 origin-left bg-ink" style={{ transform: `scaleX(${now / END})` }} /></span>
          <span className={done ? "text-ink" : undefined}>{done ? "1 test passed" : now >= FIRST + PAUSE + SECOND ? "Running" : "Writing"}</span>
          <span className="ml-auto">Simulated</span>
        </div>
      </div>
    </Card>
  );
}
