import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import { EASE } from "@/lib/motion";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Brand";

export const LINKS = [
  { label: "Product", id: "product" },
  { label: "Capabilities", id: "capabilities" },
  { label: "Research", id: "research" },
  { label: "About", id: "about" },
];

/** The section crossing the upper third of the window */
function useCurrentSection() {
  const [current, setCurrent] = useState("");
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setCurrent(entry.target.id);
      },
      { rootMargin: "-32% 0px -67% 0px" },
    );
    document.querySelectorAll("main > section").forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);
  return current;
}

export function Nav({ onSignIn }: { onSignIn: () => void }) {
  const current = useCurrentSection();
  const [hovered, setHovered] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const underlined = hovered ?? current;

  useEffect(() => {
    const page = document.querySelectorAll<HTMLElement>("main, footer");
    page.forEach((element) => { element.inert = open; });
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    const wide = matchMedia("(min-width: 768px)");
    const onWide = () => setOpen(false);
    addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-[#1c1c1c] bg-void/95 backdrop-blur-md">
      <div className="wrap flex h-[68px] items-center justify-between md:grid md:grid-cols-[1fr_auto_1fr]">
        <a href="#top" aria-label="Sage, home" className="group -m-2 flex justify-self-start p-2">
          <Logo className="transition-opacity group-hover:opacity-80" />
        </a>

        <nav aria-label="Main" className="hidden md:block" onPointerLeave={() => setHovered(null)}>
          <ul className="flex items-center gap-1">
            {LINKS.map(({ label, id }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={current === id ? "true" : undefined}
                  onPointerEnter={() => setHovered(id)}
                  onFocus={() => setHovered(id)}
                  onBlur={() => setHovered(null)}
                  className={cx("relative flex h-[68px] items-center px-3.5 text-[0.875rem] transition-colors", underlined === id ? "text-ink" : "text-soft")}
                >
                  {label}
                  {underlined === id && (
                    <motion.span layoutId="nav-line" className="absolute inset-x-3.5 -bottom-px h-px bg-ink" transition={{ duration: 0.45, ease: EASE }} />
                  )}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-2 justify-self-end md:flex">
          <button type="button" onClick={onSignIn} className="h-9 rounded-md px-3 text-[0.875rem] text-soft transition-colors hover:text-ink">Sign in</button>
          <ButtonLink href="#demo" size="sm">Try Sage</ButtonLink>
        </div>

        <button
          ref={toggle}
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
          className="relative -mr-2.5 grid size-11 place-items-center md:hidden"
        >
          {[-1, 1].map((side) => (
            <motion.span
              key={side}
              className="absolute h-[1.5px] w-5 bg-ink"
              initial={false}
              animate={open ? { y: 0, rotate: side * 45 } : { y: side * 3.5, rotate: 0 }}
              transition={{ duration: 0.35, ease: EASE }}
            />
          ))}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="absolute inset-x-0 top-full h-[calc(100dvh-68px)] overflow-y-auto bg-void md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <nav aria-label="Main" className="wrap flex min-h-full flex-col pt-4 pb-8">
              <ul>
                {LINKS.map(({ label, id }, i) => (
                  <motion.li
                    key={id}
                    className="border-b border-line"
                    initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    transition={{ duration: 0.6, ease: EASE, delay: 0.05 + i * 0.07 }}
                  >
                    <a href={`#${id}`} onClick={() => setOpen(false)} className="block py-4 text-[1.75rem] leading-tight font-medium tracking-[-0.04em]">{label}</a>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-auto grid grid-cols-2 gap-2.5 pt-8">
                <Button look="quiet" onClick={() => { setOpen(false); onSignIn(); }}>Sign in</Button>
                <ButtonLink href="#demo" onClick={() => setOpen(false)}>Try Sage</ButtonLink>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
