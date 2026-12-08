"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { RotateCcw } from "lucide-react";
import { EVT_REPLAY, EVT_SKIP, EVT_STATE, type IntroStateDetail } from "./BlackHoleCanvas";

/** Bottom-right `[ Skip · ESC ]` pill, visible from 0.0 s while the intro plays. */
export function SkipIntro() {
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    // The pre-paint script may already have started the intro.
    const initial = document.documentElement.getAttribute("data-intro") === "play";
    if (initial) queueMicrotask(() => setPlaying(true));
    const onState = (e: Event) => setPlaying((e as CustomEvent<IntroStateDetail>).detail.playing);
    window.addEventListener(EVT_STATE, onState);
    return () => window.removeEventListener(EVT_STATE, onState);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === " " || e.code === "Space") {
        e.preventDefault();
        window.dispatchEvent(new Event(EVT_SKIP));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [playing]);

  return (
    <AnimatePresence>
      {playing && (
        <motion.button
          type="button"
          key="skip"
          onClick={() => window.dispatchEvent(new Event(EVT_SKIP))}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.2 } }}
          transition={{ duration: 0.25 }}
          className="fixed right-4 bottom-4 z-50 inline-flex h-9 items-center gap-2.5 rounded-control border border-border-strong bg-surface/80 px-3.5 text-[14px] text-text-secondary transition-colors hover:border-text-muted hover:text-text-primary sm:right-6 sm:bottom-6"
          aria-label="Skip intro animation"
        >
          Skip intro
          <kbd className="rounded-control border border-border-subtle bg-inset px-1.5 text-[13px] leading-5 text-text-muted">
            Esc
          </kbd>
        </motion.button>
      )}
    </AnimatePresence>
  );
}

/** Quiet replay-intro link in the hero. */
export function ReplayIntroButton() {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(EVT_REPLAY))}
      className="group inline-flex items-center gap-1.5 rounded-sm text-[14px] text-text-muted transition-colors hover:text-text-secondary motion-reduce:hidden"
    >
      <RotateCcw aria-hidden className="size-3.5 transition-transform duration-500 group-hover:-rotate-180" />
      Replay intro
    </button>
  );
}
