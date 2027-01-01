import { useEffect, useRef } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Mark } from "@/components/ui/Brand";
import { Close } from "@/components/ui/Icons";

/** "Sign in" has nowhere real to go, so it says so plainly and never asks for credentials */
export function ConceptDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="concept-title"
      onClose={onClose}
      onPointerDown={(event) => { if (event.target === ref.current) onClose(); }}
      className="m-auto w-[min(420px,calc(100vw-32px))] rounded-lg border border-line-strong bg-raised text-ink transition-[opacity,translate,overlay,display] duration-300 transition-discrete backdrop:bg-black/70 backdrop:transition-opacity open:opacity-100 not-open:translate-y-2 not-open:opacity-0 starting:open:translate-y-3 starting:open:opacity-0"
    >
      <div className="p-6">
        <div className="flex items-start justify-between">
          <Mark className="size-8" />
          <button type="button" aria-label="Close" onClick={onClose} className="-mt-2 -mr-2 grid size-10 place-items-center rounded-md text-quiet transition-colors hover:text-ink"><Close /></button>
        </div>
        <h2 id="concept-title" className="mt-6 text-h3">There is no account to sign in to</h2>
        <p className="mt-2 text-[0.9375rem] text-soft">Sage is a fictional company, made as a portfolio concept. The demonstration on this page is open to everyone and needs no details from you.</p>
        <ButtonLink href="#demo" onClick={onClose} className="mt-6 w-full">Try the demonstration</ButtonLink>
      </div>
    </dialog>
  );
}
