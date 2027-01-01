import { Pause, Play } from "@/components/ui/Icons";
import { useMotionState, useRest } from "@/lib/motion";
import { BRANDS } from "./brands";

const GAP = 60; // px between brands
/** Whole pixels, so that both sets land on the screen's pixels alike and the loop has no visible step */
const room = (width: number) => Math.round(width) + GAP;
const SPEED = 31.135; // px a second
// The loop moves by exactly one set, so its length sets the time it takes
const LOOP = BRANDS.reduce((sum, { width }) => sum + room(width), 0) / SPEED;

export function CapabilityMarquee() {
  const ref = useRest<HTMLDivElement>();
  const { calm, paused, togglePaused } = useMotionState();
  return (
    <section aria-label="AI and technology brands, shown for illustration" className="mt-[clamp(48px,6vw,80px)] border-y border-[#1c1c1c]">
      <div ref={ref} className="wrap flex h-[64px] items-center gap-5">
        <div className={calm ? "min-w-0 flex-1 overflow-x-auto" : "min-w-0 flex-1 overflow-hidden mask-x-from-92% mask-x-to-100%"}>
          <div className="flex w-max" style={calm ? undefined : { animation: `marquee ${LOOP.toFixed(2)}s linear infinite` }}>
            {(calm ? [0] : [0, 1]).map((copy) => (
              <ul key={copy} aria-hidden={copy > 0} className="flex shrink-0">
                {BRANDS.map(({ name, logo, width }) => (
                  <li key={name} className="shrink-0" style={{ width: room(width) }}>
                    <img src={logo} alt={copy ? "" : name} width={width} height={32} draggable={false} decoding="sync" className="h-8 max-w-none" style={{ width }} />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
        {!calm && (
          <button type="button" aria-pressed={paused} onClick={togglePaused} className="label flex h-9 items-center gap-1.5 border-l border-line pl-5 text-quiet transition-colors hover:text-ink">
            {paused ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
            {paused ? "Play" : "Pause"}<span className="max-sm:sr-only">motion</span>
          </button>
        )}
      </div>
    </section>
  );
}
