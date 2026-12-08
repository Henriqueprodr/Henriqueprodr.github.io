"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { preconnect, preloadModule } from "react-dom";

export const INTRO_SEEN_KEY = "intro_seen";
export const EVT_SKIP = "intro:skip";
export const EVT_REPLAY = "intro:replay";
export const EVT_STATE = "intro:state";

export type IntroStateDetail = { playing: boolean };

const ORIGIN = "https://www.ascii-magic.com";
const SCRIPT_SRC = `${ORIGIN}/ascii/ascii.js`;
const PIECE = "mandelbrot-zoom";
// The runtime imports these one level at a time; hinting them lets them load in parallel.
const MODULES = ["player.js", "glyphs.js", "canvas.js", `pieces/${PIECE}.js`, "lib/kit.js"].map(
  (m) => `${ORIGIN}/ascii/${m}`,
);

// mandelbrot-zoom is an 84 × 36 grid; a cell is size × 0.602 wide and size tall.
const COLS_PER_PX = 84 * 0.602;
const ROWS_PER_PX = 36;

const T_VEIL = 1800;
const T_REVEAL = 2400;
const SKIP_MS = 280;
const DEFINE_TIMEOUT_MS = 5000;
const FIRST_FRAME_TIMEOUT_MS = 8000;

type Fade = "intro" | "quick" | "none";

function setIntroAttr(value: "play" | "veil" | null) {
  const html = document.documentElement;
  if (value) html.setAttribute("data-intro", value);
  else html.removeAttribute("data-intro");
}

function announce(playing: boolean) {
  window.dispatchEvent(new CustomEvent<IntroStateDetail>(EVT_STATE, { detail: { playing } }));
}

function markSeen() {
  try {
    sessionStorage.setItem(INTRO_SEEN_KEY, "1");
  } catch {
    /* storage disabled */
  }
}

/** Font size that makes the art cover the hero, like `object-fit: cover`. */
const coverSize = (w: number, h: number) => Math.max(w / COLS_PER_PX, h / ROWS_PER_PX);

/**
 * Hosts ASCII Magic's mandelbrot-zoom (look "dots") behind the hero. The intro
 * is timer-driven, so the copy reveals on schedule even if the script never loads.
 */
export default function MandelbrotBackdrop() {
  preconnect(ORIGIN, { crossOrigin: "anonymous" });
  for (const href of [SCRIPT_SRC, ...MODULES]) preloadModule(href, { as: "script", crossOrigin: "anonymous" });

  const hostRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const artRef = useRef<HTMLElement | null>(null);
  const pxRef = useRef(0);

  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [run, setRun] = useState(0);
  const [size, setSize] = useState(0);
  const [fade, setFade] = useState<Fade>("quick");
  const [artReady, setArtReady] = useState(false);

  // Mount <ascii-art> only once the element is defined, so it starts exactly once.
  useEffect(() => {
    let done = false;
    const timeout = window.setTimeout(() => {
      if (!done) setFailed(true);
    }, DEFINE_TIMEOUT_MS);
    customElements.whenDefined("ascii-art").then(() => {
      if (done) return;
      done = true;
      window.clearTimeout(timeout);
      setReady(true);
    });
    return () => {
      done = true;
      window.clearTimeout(timeout);
    };
  }, []);

  // Keep the stage covering the hero. Only the first size goes in as an attribute;
  // later resizes set --ascii-size, which the player picks up without restarting.
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const ro = new ResizeObserver(() => {
      const r = host.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return;
      const px = coverSize(r.width, r.height);
      pxRef.current = px;
      const stage = stageRef.current;
      if (stage) {
        stage.style.width = `${Math.ceil(COLS_PER_PX * px) + 1}px`;
        stage.style.height = `${Math.ceil(ROWS_PER_PX * px) + 1}px`;
      }
      artRef.current?.style.setProperty("--ascii-size", `${px}px`);
      setSize((s) => s || px);
    });
    ro.observe(host);
    return () => ro.disconnect();
  }, []);

  // Fade the stage in once the player has drawn its first frame.
  useEffect(() => {
    if (!ready || !size) return;
    let raf = 0;
    const started = performance.now();
    const poll = () => {
      const canvas = artRef.current?.shadowRoot?.querySelector("canvas");
      if (canvas && canvas.width > 0) {
        setArtReady(true);
        return;
      }
      if (performance.now() - started < FIRST_FRAME_TIMEOUT_MS) raf = requestAnimationFrame(poll);
    };
    raf = requestAnimationFrame(poll);
    return () => cancelAnimationFrame(raf);
  }, [ready, size, run]);

  // Intro timeline, skip and replay.
  useEffect(() => {
    const html = document.documentElement;
    const reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timers: number[] = [];
    let playing = false;

    const clearTimers = () => {
      timers.forEach((t) => window.clearTimeout(t));
      timers = [];
    };

    const settle = () => {
      playing = false;
      clearTimers();
      setIntroAttr(null);
      markSeen();
      announce(false);
    };

    const playIntro = () => {
      playing = true;
      setFade("intro");
      announce(true);
      timers.push(
        window.setTimeout(() => setIntroAttr("veil"), T_VEIL),
        window.setTimeout(settle, T_REVEAL),
      );
    };

    if (html.getAttribute("data-intro") === "play") {
      playIntro();
    } else {
      queueMicrotask(() => setFade(reduceMq.matches ? "none" : "quick"));
    }

    const onSkip = () => {
      if (!playing) return;
      html.setAttribute("data-intro-skip", "");
      settle();
      timers.push(window.setTimeout(() => html.removeAttribute("data-intro-skip"), SKIP_MS + 40));
    };
    window.addEventListener(EVT_SKIP, onSkip);

    const onReplay = () => {
      if (reduceMq.matches) return;
      clearTimers();
      try {
        sessionStorage.removeItem(INTRO_SEEN_KEY);
      } catch {
        /* storage disabled */
      }
      window.scrollTo({ top: 0, behavior: "instant" });
      html.removeAttribute("data-intro-skip");
      setIntroAttr("play");
      setArtReady(false);
      setSize((s) => pxRef.current || s);
      setRun((r) => r + 1);
      playIntro();
    };
    window.addEventListener(EVT_REPLAY, onReplay);

    return () => {
      clearTimers();
      window.removeEventListener(EVT_SKIP, onSkip);
      window.removeEventListener(EVT_REPLAY, onReplay);
    };
  }, []);

  return (
    <div ref={hostRef} aria-hidden="true" className="absolute inset-0 overflow-hidden bg-void">
      <Script
        type="module"
        src={SCRIPT_SRC}
        crossOrigin="anonymous"
        strategy="afterInteractive"
        onError={() => setFailed(true)}
      />
      <div
        ref={stageRef}
        data-art
        data-art-fade={fade}
        data-art-ready={artReady ? "" : undefined}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
      >
        {ready && !failed && size ? (
          <ascii-art
            key={run}
            ref={(el: HTMLElement | null) => {
              artRef.current = el;
            }}
            piece={PIECE}
            look="dots"
            size={size}
            className="block"
          />
        ) : null}
      </div>
    </div>
  );
}
