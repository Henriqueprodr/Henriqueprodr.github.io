"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import { FULL_NAME } from "@/data/profile";
import { ProfileLinks } from "./ProfileLinks";

const ANCHORS = [
  { href: "/#apps", label: "Apps" },
  { href: "/#about", label: "About" },
];

/** `hasLogo` is true when public/logo.svg exists; it renders as a tinted mask. */
export default function Navbar({ hasLogo = false }: { hasLogo?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onResize = () => window.innerWidth >= 1024 && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  const solid = scrolled || open;

  return (
    <header
      data-intro-reveal
      className={`fixed inset-x-0 top-0 z-40 border-b transition-colors duration-300 ${
        solid ? "border-border-subtle bg-void/90" : "border-transparent bg-linear-to-b from-void/85 to-transparent"
      }`}
    >
      <nav aria-label="Primary" className="mx-auto flex h-16 max-w-landing items-center justify-between gap-6 px-5 sm:px-8">
        <Link
          href="/"
          className="inline-flex h-9 items-center gap-2.5 rounded-sm font-display text-[17px] text-text-primary"
          onClick={() => setOpen(false)}
        >
          {hasLogo ? (
            <span aria-hidden className="size-6 bg-text-primary [mask:url(/logo.svg)_center/contain_no-repeat]" />
          ) : null}
          {FULL_NAME}
        </Link>

        <div className="hidden items-center gap-4 lg:flex">
          <ul className="flex items-center gap-1">
            {ANCHORS.map((a) => (
              <li key={a.href}>
                <Link
                  href={a.href}
                  className="inline-flex h-9 items-center rounded-sm px-3 text-[14px] text-text-secondary transition-colors hover:text-text-primary"
                >
                  {a.label}
                </Link>
              </li>
            ))}
          </ul>
          <span aria-hidden className="h-5 w-px bg-border-strong" />
          <ProfileLinks size="sm" compact />
        </div>

        <button
          type="button"
          className="inline-flex size-9 items-center justify-center rounded-control border border-border-strong bg-surface text-text-primary lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-4" aria-hidden /> : <Menu className="size-4" aria-hidden />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="border-t border-border-subtle bg-void px-5 pt-4 pb-6 sm:px-8 lg:hidden"
          >
            <ul className="flex flex-col">
              {ANCHORS.map((a) => (
                <li key={a.href} className="border-b border-border-subtle">
                  <Link
                    href={a.href}
                    onClick={() => setOpen(false)}
                    className="flex h-12 items-center text-[15px] text-text-secondary"
                  >
                    {a.label}
                  </Link>
                </li>
              ))}
            </ul>
            <ProfileLinks size="md" className="mt-5" />
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
