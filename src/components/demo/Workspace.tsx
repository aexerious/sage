import { useEffect, useMemo, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import { useActive, useClock, useMotionState, useRest } from "@/lib/motion";
import { Logo, Mark } from "@/components/ui/Brand";
import { ArrowUp, Check, Chevron, Doc, Pause, Play, Replay, Skip } from "@/components/ui/Icons";
import { SCRIPTS, type Script } from "./scripts";

/* ---------- Timing, in milliseconds ---------- */
const LEAD = 900;
const LETTER = 34;
const SEND = 420;
const STEP = 1050;
const WORD = 46;
const FIGURE = 1100;

const countWords = (text: string) => text.split(" ").length;

function plan(script: Script) {
  const sent = LEAD + script.prompt.length * LETTER + SEND;
  const thought = sent + 350 + script.steps.length * STEP;
  const before = script.before.reduce((sum, text) => sum + countWords(text), 0);
  const after = script.after.reduce((sum, text) => sum + countWords(text), 0);
  const figure = thought + 250 + before * WORD;
  const resume = figure + FIGURE;
  return { sent, thought, before, figure, resume, end: resume + after * WORD + 300 };
}

export function Workspace() {
  const frame = useRest<HTMLDivElement>();
  const active = useActive(frame, 0.25);
  const { calm } = useMotionState();
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);
  const script = SCRIPTS[index];
  const timing = useMemo(() => plan(script), [script]);
  const [time, setTime] = useClock(active && !held, timing.end);
  const now = calm ? timing.end : time;
  const done = now >= timing.end;

  // null follows the demonstration: open while thinking, closed once the answer starts
  const [opened, setOpened] = useState<boolean | null>(null);

  const play = (next: number) => {
    setIndex(next);
    setTime(0);
    setHeld(false);
    setOpened(null);
  };

  /* ---------- What the clock shows ---------- */
  const typed = Math.max(0, Math.min(script.prompt.length, Math.floor((now - LEAD) / LETTER)));
  const sent = now >= timing.sent;
  const stepsDone = Math.max(0, Math.min(script.steps.length, Math.floor((now - timing.sent - 350) / STEP)));
  const thinking = sent && now < timing.thought;
  const answering = now >= timing.thought;
  const wordsBefore = Math.max(0, Math.floor((now - timing.thought - 250) / WORD));
  const wordsAfter = Math.max(0, Math.floor((now - timing.resume) / WORD));
  const Figure = script.figure;
  const reasoningOpen = opened ?? thinking;

  /* Keep the newest line in view, unless the visitor has scrolled back */
  const thread = useRef<HTMLDivElement>(null);
  const following = useRef(true);
  useEffect(() => { following.current = true; }, [index]);
  useEffect(() => {
    const element = thread.current;
    if (element && following.current && !calm) element.scrollTop = element.scrollHeight;
  }, [now, calm]);
  // The composer grows when the answer is finished, which shortens the conversation above it
  useEffect(() => {
    const element = thread.current;
    if (!element || calm) return;
    const observer = new ResizeObserver(() => { if (following.current) element.scrollTop = element.scrollHeight; });
    observer.observe(element);
    return () => observer.disconnect();
  }, [calm]);

  return (
    <div ref={frame} role="group" aria-label="Sage workspace, scripted demonstration" className="relative">
      <div className="relative rounded-lg border border-line bg-raised shadow-[0_-24px_80px_-30px_rgb(255_255_255/0.13),0_40px_80px_-20px_#000]">
        <span className="beam" aria-hidden="true" />

        {/* Title bar */}
        <div className="flex h-12 items-center gap-3 border-b border-line pr-2 pl-4">
          <Mark className="size-5 text-soft sm:hidden" />
          <Logo className="text-soft max-sm:hidden lg:w-[196px]" />
          <p className="hidden min-w-0 items-center gap-2.5 truncate text-[0.8125rem] sm:flex">
            <span className="truncate font-medium">{script.title}</span>
            <span className="label text-quiet">{script.kind}</span>
          </p>
          <span className="label ml-auto rounded-sm border whitespace-nowrap border-dashed border-line-strong px-2 py-1 text-soft">Simulated demo</span>
          <div className="flex">
            {!calm && (
              <>
                <Control label={held ? "Play demonstration" : "Pause demonstration"} onClick={() => setHeld(!held)} disabled={done}>{held ? <Play /> : <Pause />}</Control>
                <Control label="Skip to the finished answer" onClick={() => { setTime(timing.end); setHeld(false); }} disabled={done}><Skip /></Control>
                <Control label="Replay" onClick={() => play(index)}><Replay /></Control>
              </>
            )}
          </div>
        </div>

        <div className="grid h-[600px] grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)] sm:h-[640px] lg:grid-cols-[212px_minmax(0,1fr)] lg:grid-rows-1 xl:grid-cols-[212px_minmax(0,1fr)_248px]">
          {/* Examples */}
          <div className="border-line max-lg:border-b lg:border-r lg:bg-[#0a0a0a] lg:p-3">
            <p className="label hidden px-2 pt-1 pb-2 text-quiet lg:block">Examples</p>
            <ul className="scroll-thin flex gap-1.5 max-lg:overflow-x-auto max-lg:p-2.5 lg:flex-col lg:gap-0.5">
              {SCRIPTS.map((item, i) => (
                <li key={item.id} className="shrink-0">
                  <button
                    type="button"
                    aria-pressed={i === index}
                    onClick={() => play(i)}
                    className={cx("relative w-full rounded-md px-3 py-2 text-left text-[0.8125rem] transition-colors lg:px-2.5", i === index ? "bg-control text-ink" : "text-soft hover:bg-surface hover:text-ink")}
                  >
                    <span className="block truncate">{item.title}</span>
                    {i === index && !calm && (
                      <span aria-hidden="true" className="absolute inset-x-2.5 bottom-0 h-px overflow-hidden">
                        <span className="block h-full origin-left bg-soft" style={{ transform: `scaleX(${now / timing.end})` }} />
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Conversation */}
          <div className="flex min-h-0 min-w-0 flex-col">
            <div
              ref={thread}
              tabIndex={0}
              role="region"
              aria-label="Conversation"
              aria-busy={!done}
              onScroll={(event) => {
                const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
                following.current = scrollHeight - scrollTop - clientHeight < 40;
              }}
              className="scroll-thin flex-1 overflow-y-auto px-4 py-5 focus-visible:outline-offset-[-3px] sm:px-6"
            >
              <div className="mx-auto max-w-[620px]">
                {sent && (
                  <p key={script.id} className="ml-auto w-fit max-w-[88%] animate-word rounded-md bg-control px-3.5 py-2.5 text-[0.9375rem] leading-snug">{script.prompt}</p>
                )}

                {sent && (
                  <div className="mt-5 flex gap-3">
                    <Mark thinking={thinking} className="mt-0.5 size-5" />
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        aria-expanded={reasoningOpen}
                        onClick={() => setOpened(!reasoningOpen)}
                        className="group/r -my-1 flex min-h-8 items-center gap-1.5 text-[0.875rem] text-soft transition-colors hover:text-ink"
                      >
                        {thinking ? script.steps[Math.min(stepsDone, script.steps.length - 1)].title : `Reasoning summary, ${script.steps.length} steps`}
                        <Chevron className={cx("size-3.5 transition-transform duration-300", reasoningOpen && "rotate-180")} />
                      </button>

                      <div inert={!reasoningOpen} className={cx("grid transition-[grid-template-rows,opacity] duration-500 ease-sage", reasoningOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
                        <ol className="overflow-hidden pl-1">
                          {script.steps.slice(0, thinking ? stepsDone + 1 : undefined).map((step, i) => (
                            <li key={step.title} className="relative animate-word border-l border-line-strong pt-2 pb-1 pl-4 last:pb-2">
                              <span aria-hidden="true" className={cx("absolute top-[15px] -left-[3.5px] size-[6px] rounded-full", i < stepsDone ? "bg-ink" : "bg-faint")} />
                              <p className="text-[0.8125rem] font-medium">{step.title}</p>
                              <p className="text-[0.8125rem] leading-normal text-soft">{step.note}</p>
                            </li>
                          ))}
                        </ol>
                      </div>

                      {answering && (
                        <div className="mt-3 space-y-3 text-[0.9375rem] leading-[1.6] text-[#e2e2e2]">
                          <Stream id={`${script.id}-a`} paragraphs={script.before} words={wordsBefore} />
                          {now >= timing.figure && <div className="animate-word"><Figure /></div>}
                          <Stream id={`${script.id}-b`} paragraphs={script.after} words={wordsAfter} />
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Composer */}
            <div className="px-3 pb-3 sm:px-6 sm:pb-5">
              <div className="mx-auto max-w-[620px] rounded-lg border border-line-strong bg-surface p-2 pl-3.5">
                <div className="flex min-h-9 items-center gap-3">
                  {!sent ? (
                    <p aria-hidden="true" className="min-w-0 flex-1 text-[0.9375rem] leading-snug">
                      {script.prompt.slice(0, typed) || <span className="text-quiet">Ask Sage</span>}
                      <span className="ml-px inline-block h-[1.05em] w-[1.5px] animate-caret bg-ink align-[-0.18em]" />
                    </p>
                  ) : (
                    <p className="min-w-0 flex-1 truncate text-[0.875rem] text-quiet">{done ? "Choose another question to see it worked through" : "Sage is working"}</p>
                  )}
                  <span aria-hidden="true" className={cx("grid size-9 place-items-center rounded-md transition-colors", typed === script.prompt.length && !sent ? "bg-white text-void" : "bg-[#242424] text-quiet")}><ArrowUp /></span>
                </div>
                <div className={cx("grid transition-[grid-template-rows,opacity] duration-500 ease-sage", done ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")} inert={!done}>
                  <div className="overflow-hidden">
                    <div className="mt-1.5 mb-0.5 -ml-1.5 flex flex-col border-t border-line pt-1.5">
                      {SCRIPTS.map((item, i) => i !== index && (
                        <button key={item.id} type="button" onClick={() => play(i)} className="truncate rounded-sm px-1.5 py-1.5 text-left text-[0.8125rem] text-soft transition-colors hover:bg-control hover:text-ink">{item.prompt}</button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Progress */}
          <aside aria-label="Task progress" className="hidden flex-col border-l border-line p-4 xl:flex">
            <p className="label flex justify-between text-quiet"><span>Progress</span><span>{stepsDone} of {script.steps.length}</span></p>
            <ol className="mt-3">
              {script.steps.map((step, i) => {
                const complete = i < stepsDone;
                const running = thinking && i === stepsDone;
                return (
                  <li key={step.title} className={cx("flex items-center gap-2.5 py-1.5 text-[0.8125rem] transition-colors duration-500", complete || running ? "text-ink" : "text-quiet")}>
                    <span aria-hidden="true" className={cx("grid size-4 shrink-0 place-items-center rounded-full border transition-colors duration-500", complete ? "border-ink bg-ink text-void" : running ? "border-soft" : "border-line-strong")}>
                      {complete && <Check className="size-2.5" strokeWidth={2.2} />}
                      {running && <span className="size-1.5 rounded-full bg-ink" />}
                    </span>
                    {step.title}
                  </li>
                );
              })}
            </ol>
            <p className="label mt-6 border-t border-line pt-4 text-quiet">Sample sources</p>
            <ul className="mt-2">
              {script.sources.map((source, i) => (
                <li key={source} className={cx("flex items-center gap-2 py-1.5 text-[0.8125rem] text-soft transition-opacity duration-700", stepsDone > i ? "opacity-100" : "opacity-0")}>
                  <Doc className="size-3.5 text-quiet" />{source}
                </li>
              ))}
            </ul>
            <p className="mt-auto text-[0.75rem] leading-normal text-quiet">This is a scripted preview. The answers were written in advance, and no AI model is running.</p>
          </aside>
        </div>
      </div>
      <p className="mt-3 text-center text-[0.75rem] text-quiet xl:hidden">A scripted preview. The answers were written in advance, and no AI model is running.</p>
    </div>
  );
}

function Control({ label, children, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button type="button" aria-label={label} title={label} {...rest} className="grid size-9 place-items-center rounded-md text-soft transition-colors hover:bg-control hover:text-ink disabled:cursor-default disabled:text-[#4a4a4a] disabled:hover:bg-transparent">{children}</button>
  );
}

/** Words arrive one at a time, each coming into focus */
function Stream({ id, paragraphs, words }: { id: string; paragraphs: string[]; words: number }) {
  let start = 0;
  return paragraphs.map((text, p) => {
    const list = text.split(" ");
    const shown = words - start;
    start += list.length;
    if (shown <= 0) return null;
    return (
      <p key={`${id}-${p}`}>
        {list.slice(0, shown).map((word, i) => <span key={i} className="animate-word">{word} </span>)}
      </p>
    );
  });
}
