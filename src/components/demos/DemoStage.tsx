"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { C } from "../schematics/primitives";

// Animated app demos: a looping clock that drives a pure function of time.
// The clock pauses offscreen and in hidden tabs, holds `still` under reduced motion,
// and `?t=<sec>` in the URL freezes it on one frame (used for review screenshots).

const FRAME_MS = 1000 / 30;

/** cubic-bezier(0.16, 1, 0.3, 1), solved for y at x. */
function easeOut(x: number) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  let lo = 0;
  let hi = 1;
  let s = x;
  for (let i = 0; i < 24; i++) {
    s = (lo + hi) / 2;
    const bx = 3 * (1 - s) * (1 - s) * s * 0.16 + 3 * (1 - s) * s * s * 0.3 + s * s * s;
    if (bx < x) lo = s;
    else hi = s;
  }
  return 3 * (1 - s) * (1 - s) * s * 1 + 3 * (1 - s) * s * s * 1 + s * s * s;
}

/** Eased 0 → 1 progress of `t` between `a` and `b` seconds (clamped). */
export function seg(t: number, a: number, b: number) {
  return easeOut((t - a) / (b - a));
}

export function lerp(from: number, to: number, p: number) {
  return from + (to - from) * p;
}

/** Pointer arrow for clicking/pointing beats; (x, y) is the tip. `press` 0–1 shrinks it slightly. */
export function Cursor({ x, y, press = 0, o = 1 }: { x: number; y: number; press?: number; o?: number }) {
  const s = 1.6 * (1 - 0.12 * press);
  return (
    <path
      d="M0 0 L0 22 L6 17 L10 26 L14 24 L10 15.5 L17 15.5 Z"
      transform={`translate(${x} ${y}) scale(${s})`}
      fill={C.text}
      stroke={C.void}
      strokeWidth={1.4}
      strokeLinejoin="round"
      opacity={o}
    />
  );
}

export function DemoStage({
  duration,
  still,
  children,
}: {
  /** Loop length in seconds. */
  duration: number;
  /** Frame shown under prefers-reduced-motion and before hydration. */
  still: number;
  children: (t: number) => ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(still);

  useEffect(() => {
    let raf = 0;
    const fixed = Number.parseFloat(new URLSearchParams(window.location.search).get("t") ?? "");
    if (Number.isFinite(fixed)) {
      raf = requestAnimationFrame(() => setT(fixed % duration));
      return () => cancelAnimationFrame(raf);
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let visible = false;
    let elapsed = 0;
    let last = 0;
    let lastPaint = 0;

    const tick = (now: number) => {
      if (last) elapsed += now - last;
      last = now;
      if (now - lastPaint >= FRAME_MS) {
        lastPaint = now;
        setT((elapsed / 1000) % duration);
      }
      raf = requestAnimationFrame(tick);
    };
    const run = () => {
      cancelAnimationFrame(raf);
      last = 0;
      if (visible && !document.hidden) raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      run();
    });
    if (ref.current) io.observe(ref.current);
    document.addEventListener("visibilitychange", run);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", run);
    };
  }, [duration]);

  return (
    <div ref={ref} className="absolute inset-0">
      {children(t)}
    </div>
  );
}
