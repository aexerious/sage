import { IconCloud } from "@/components/ui/icon-cloud";
import { useMotionState } from "@/lib/motion";
import { Card, CardText } from "./Bento";
import { LOGOS, TECHNOLOGIES } from "./technologies";

const LABEL = `A turning cloud of technology logos: ${TECHNOLOGIES.join(", ")}`;

// At these card widths the description takes one line more. The cloud gives up that line, so the card's height stays put
const GIVE = "max-sm:@min-[327px]:@max-[353px]:min-h-[396.75px] max-sm:@min-[456px]:@max-[489px]:min-h-[396.75px] sm:@min-[463.5px]:@max-[500px]:min-h-[396.75px]";

export function EcosystemCard() {
  const { calm, paused } = useMotionState();
  return (
    <Card area="lg:col-span-5" delay={0.08} labelledBy="card-ecosystem" className="@container flex flex-col">
      <div className={`relative min-h-[420px] flex-1 overflow-hidden bg-[linear-gradient(#0a0a0a,#101010)] ${GIVE}`}>
        <IconCloud images={LOGOS} label={LABEL} paused={paused} calm={calm} className="absolute inset-0 size-full" />
        <p className="label pointer-events-none absolute top-5 left-5 text-quiet sm:left-6">DEVELOPMENT ECOSYSTEM</p>
      </div>
      <CardText id="card-ecosystem" title="Build without boundaries." className="border-t border-line p-5 sm:p-6">From your first line of code to complex applications, explore a world of languages, frameworks and development tools with Sage.</CardText>
    </Card>
  );
}
