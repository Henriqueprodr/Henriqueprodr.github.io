"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Copy } from "lucide-react";

export function CopyHomebrew({ command }: { command: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = command;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <button
      type="button"
      onClick={copy}
      title={command}
      className="inline-flex items-center gap-1.5 rounded-sm underline decoration-border-strong decoration-dotted underline-offset-4 transition-colors hover:text-accent-amber hover:decoration-accent-amber"
    >
      <AnimatePresence mode="wait" initial={false}>
        {copied ? (
          <motion.span
            key="ok"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="inline-flex"
          >
            <Check aria-hidden className="size-3.5 text-accent-bio" />
          </motion.span>
        ) : (
          <motion.span key="copy" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="inline-flex">
            <Copy aria-hidden className="size-3.5" />
          </motion.span>
        )}
      </AnimatePresence>
      <span aria-live="polite">{copied ? "Copied to clipboard" : "Copy Homebrew command"}</span>
    </button>
  );
}
