"use client";

import { useEffect, useRef, useState } from "react";
import { BlackHoleEngine } from "@/lib/blackhole-engine";
import { Shake } from "@/lib/blackhole-scene";
import {
  INTRO_DURATION,
  T_LAYOUT_START,
  T_REVEAL,
  ambientClock,
  introClock,
  layoutProgress,
  staticClock,
} from "@/lib/timeline";

export const INTRO_SEEN_KEY = "bh_intro_seen";
export const EVT_SKIP = "bh:skip";
export const EVT_REPLAY = "bh:replay";
export const EVT_STATE = "bh:state";

export type IntroStateDetail = { playing: boolean };

const SKIP_MS = 280;
const PARALLAX_RAMP_S = 1.2;

type Mode = "intro" | "ambient" | "static";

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

const easeOutCubic = (x: number) => 1 - Math.pow(1 - Math.min(Math.max(x, 0), 1), 3);

/**
 * Hosts the WebGL2 black hole behind the hero: plays the 3.2 s intro (or skips
 * straight to the settled hero), then idles in a low-power ambient orbit.
 */
export default function BlackHoleCanvas() {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const html = document.documentElement;

    const allowSoftware = new URLSearchParams(window.location.search).has("webgl");
    const engine = BlackHoleEngine.create(canvas, { allowSoftware });
    if (!engine) {
      setIntroAttr(null);
      announce(false);
      setFallback(true);
      return;
    }

    const reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const fpsCap = coarse || window.innerWidth < 768 ? 24 : 30;

    let mode: Mode = reduceMq.matches ? "static" : html.getAttribute("data-intro") === "play" ? "intro" : "ambient";
    let tReal = 0;
    let ambientT = 0;
    let wall = 0;
    let prevTEnv = 0;
    let skipping: { from: number; start: number } | null = null;
    let revealed = mode !== "intro";
    let veiled = mode !== "intro";
    const shake = new Shake();
    const pointer = { x: 0, y: 0 };
    const parallax = { x: 0, y: 0 };

    let raf = 0;
    let running = false;
    let inView = true;
    let pageVisible = document.visibilityState === "visible";
    let last = 0;
    let disposed = false;

    const renderStatic = () => {
      engine.render({
        clock: staticClock(),
        effects: false,
        layout: 1,
        parallax: { x: 0, y: 0 },
        shake: { dx: 0, dy: 0, split: 0 },
        wallTime: 0,
      });
    };

    const settle = () => {
      mode = "ambient";
      ambientT = 0;
      skipping = null;
      shake.reset();
      html.removeAttribute("data-intro-skip");
      setIntroAttr(null);
      markSeen();
      announce(false);
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dtRaw = (now - last) / 1000;
      if (mode === "ambient" && dtRaw < 1 / fpsCap - 0.002) return;
      last = now;
      const dt = Math.min(dtRaw, 0.1);
      wall += dt;

      if (mode === "intro") {
        let effects = true;
        if (skipping) {
          const p = (now - skipping.start) / SKIP_MS;
          tReal = skipping.from + (INTRO_DURATION - skipping.from) * easeOutCubic(p);
          effects = false;
          if (p >= 1) tReal = INTRO_DURATION;
        } else {
          tReal += dt;
        }
        if (!veiled && tReal >= T_LAYOUT_START) {
          veiled = true;
          setIntroAttr("veil");
        }
        if (!revealed && tReal >= T_REVEAL) {
          revealed = true;
          setIntroAttr(null);
        }
        const clock = introClock(tReal);
        shake.step(prevTEnv, clock.tEnv, dt, effects);
        prevTEnv = clock.tEnv;
        engine.render({
          clock,
          effects,
          layout: layoutProgress(tReal),
          parallax: { x: 0, y: 0 },
          shake: { dx: shake.dx, dy: shake.dy, split: shake.split },
          wallTime: wall,
        });
        if (tReal >= INTRO_DURATION) settle();
        return;
      }

      // Ambient orbit: 0.12× speed, eased cursor parallax.
      ambientT += dt;
      const ramp = Math.min(ambientT / PARALLAX_RAMP_S, 1);
      const k = 1 - Math.pow(0.001, dt);
      parallax.x += (pointer.x * ramp - parallax.x) * k;
      parallax.y += (pointer.y * ramp - parallax.y) * k;
      engine.render({
        clock: ambientClock(ambientT),
        effects: false,
        layout: 1,
        parallax,
        shake: { dx: 0, dy: 0, split: 0 },
        wallTime: wall,
      });
    };

    const start = () => {
      if (disposed || running || mode === "static" || !inView || !pageVisible || engine.lost) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const resize = () => {
      const r = host.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return;
      engine.resize(r.width, r.height, Math.min(window.devicePixelRatio || 1, 2));
      if (mode === "static") renderStatic();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    document.fonts?.ready.then(() => {
      if (disposed) return;
      engine.refreshFont();
      if (mode === "static") renderStatic();
    });

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) start();
        else stop();
      },
      { threshold: 0 },
    );
    io.observe(host);

    const onVisibility = () => {
      pageVisible = document.visibilityState === "visible";
      if (pageVisible) start();
      else stop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    const onSkip = () => {
      if (mode !== "intro" || skipping) return;
      skipping = { from: tReal, start: performance.now() };
      html.setAttribute("data-intro-skip", "");
      veiled = revealed = true;
      setIntroAttr(null);
      announce(false);
    };
    window.addEventListener(EVT_SKIP, onSkip);

    const onReplay = () => {
      if (mode === "static") return;
      try {
        sessionStorage.removeItem(INTRO_SEEN_KEY);
      } catch {
        /* storage disabled */
      }
      window.scrollTo({ top: 0, behavior: "instant" });
      html.removeAttribute("data-intro-skip");
      setIntroAttr("play");
      mode = "intro";
      tReal = 0;
      prevTEnv = 0;
      skipping = null;
      veiled = revealed = false;
      shake.reset();
      announce(true);
      inView = true;
      start();
    };
    window.addEventListener(EVT_REPLAY, onReplay);

    const onReduceChange = () => {
      if (reduceMq.matches) {
        stop();
        if (mode === "intro") settle();
        mode = "static";
        renderStatic();
      } else {
        mode = "ambient";
        start();
      }
    };
    reduceMq.addEventListener("change", onReduceChange);

    const onLost = (e: Event) => {
      e.preventDefault();
      engine.lost = true;
      stop();
      setIntroAttr(null);
      announce(false);
      setFallback(true);
    };
    canvas.addEventListener("webglcontextlost", onLost);

    if (mode === "static") {
      setIntroAttr(null);
      renderStatic();
    } else {
      announce(mode === "intro");
      start();
    }

    return () => {
      disposed = true;
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener(EVT_SKIP, onSkip);
      window.removeEventListener(EVT_REPLAY, onReplay);
      reduceMq.removeEventListener("change", onReduceChange);
      canvas.removeEventListener("webglcontextlost", onLost);
      engine.dispose();
    };
  }, []);

  return (
    <div ref={hostRef} aria-hidden="true" className="absolute inset-0 overflow-hidden bg-void">
      {fallback ? (
        <div className="bh-fallback absolute inset-0" data-testid="bh-fallback" />
      ) : (
        <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" data-testid="bh-canvas" />
      )}
    </div>
  );
}
