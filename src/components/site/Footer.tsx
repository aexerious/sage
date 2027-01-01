import { Logo } from "@/components/ui/Brand";
import { LINKS } from "./Nav";

export function Footer() {
  return (
    <footer className="border-t border-line bg-void">
      <div className="wrap flex flex-col gap-x-10 gap-y-6 py-9 md:flex-row md:items-center">
        <a href="#top" aria-label="Sage, back to top" className="flex w-fit"><Logo /></a>
        <ul className="-mx-2 flex flex-wrap md:mx-0">
          {LINKS.map(({ label, id }) => (
            <li key={id}><a href={`#${id}`} className="block px-2 py-1.5 text-[0.875rem] text-soft transition-colors hover:text-ink">{label}</a></li>
          ))}
        </ul>
        <p className="text-[0.8125rem] text-quiet md:ml-auto md:text-right">Intelligence with intention.<br />Sage is fictional, and made as a portfolio concept.</p>
      </div>
    </footer>
  );
}
