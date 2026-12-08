"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, ShieldAlert } from "lucide-react";

const code = "rounded-[4px] bg-inset px-1.5 py-0.5 font-mono text-[13px] text-text-primary";

export function GatekeeperNote({ name, homebrew }: { name: string; homebrew: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const cask = homebrew.replace("brew install --cask ", "");
  return (
    <section className="rounded-card border border-border-subtle bg-surface specular">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-4 rounded-card px-5 py-4 text-left"
      >
        <span className="flex items-center gap-3">
          <ShieldAlert aria-hidden className="size-4 shrink-0 text-accent-amber" />
          <span className="text-[15px] font-medium text-text-primary">macOS first-launch / Gatekeeper note</span>
        </span>
        <ChevronDown
          aria-hidden
          className={`size-4 shrink-0 text-text-muted transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            key="body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-3 border-t border-border-subtle px-5 py-5 text-[15px] text-text-secondary">
              <p>
                {name} is an open-source build that is ad-hoc signed rather than notarized by Apple, so macOS asks you to
                approve it the first time it opens. Don&apos;t disable Gatekeeper globally; approve just this app:
              </p>
              <ol className="flex list-decimal flex-col gap-2 pl-5 marker:font-mono marker:text-text-muted">
                <li>
                  Control-click <span className={code}>{name}.app</span> in Applications, choose <b className="font-medium text-text-primary">Open</b>, then
                  confirm <b className="font-medium text-text-primary">Open</b>.
                </li>
                <li>
                  Or go to <b className="font-medium text-text-primary">System Settings → Privacy &amp; Security</b> and
                  click <b className="font-medium text-text-primary">Open Anyway</b>.
                </li>
                <li>
                  Or clear the quarantine flag yourself:{" "}
                  <span className={code}>xattr -cr /Applications/{name}.app</span>
                </li>
                <li>
                  With Homebrew versions that still support it, install without quarantine:{" "}
                  <span className={`${code} break-all`}>brew install --cask --no-quarantine {cask}</span>
                </li>
              </ol>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
