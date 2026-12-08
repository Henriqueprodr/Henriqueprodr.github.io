// CPU half of the blackhole_clean.py port: per-frame envelopes (Scene.advance)
// and the orbiting camera (camera / ray_dirs). The GPU half lives in
// blackhole-shaders.ts.

import { smooth, type SimClock } from "./timeline";

export const R_IN = 2.6;
export const R_OUT = 10.5;
export const T_COLLAPSE0 = 1.8;
export const T_COLLAPSE1 = 2.6;
export const T_MASS1 = 4.4;
export const T_DISK0 = 3.0;
export const T_DISK1 = 7.0;
export const T_JET = 7.5;
export const T_DIVE0 = 14.0;
export const T_DIVE1 = 19.0;
export const T_FADE = 19.2;
export const CYCLE = 20.0;

/** Reference cell size in "pixels" (the Python script's 5×9 cells at 1280×720). */
export const CELL_W = 5;
export const CELL_H = 9;
export const REF_WIDTH = 1280;

type Vec3 = [number, number, number];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const normalize = (v: Vec3): Vec3 => {
  const l = Math.hypot(v[0], v[1], v[2]) + 1e-12;
  return [v[0] / l, v[1] / l, v[2] / l];
};

export interface CameraFrame {
  pos: Vec3;
  fwd: Vec3;
  right: Vec3;
  up: Vec3;
  fov: number;
}

function elevationAt(tc: number): number {
  const k = Math.min(Math.max((tc - 7) / 7, 0), 1);
  return 0.07 + 0.32 * Math.pow(Math.sin(Math.PI * k), 1.5);
}

/**
 * Port of camera(): azimuth follows the animation clock, elevation and the
 * end-of-cycle dive follow the envelope clock (frozen once the hero settles,
 * so the dive never triggers). `parallax` adds ±0.08 rad of cursor offset.
 */
export function cameraAt(clock: SimClock, parallax: { x: number; y: number }): CameraFrame {
  const tc = clock.tAnim;
  const te = clock.tEnv;
  let az = 0.25 + 0.05 * tc + (tc > 6 ? 0.22 * smooth((tc - 6) / 8) * (tc - 6) : 0);
  let el = elevationAt(te);
  const dive = smooth((te - T_DIVE0) / (T_DIVE1 - T_DIVE0));
  const dist = lerp(21.0, 2.0, Math.pow(dive, 1.6));
  el = lerp(el, 0.04, dive);
  az += 1.8 * dive * dive;
  az += parallax.x * 0.08;
  el += parallax.y * 0.08;
  const fov = (lerp(58, 105, dive) * Math.PI) / 180;
  const roll = 0.12 * Math.sin(tc * 0.35) + 0.35 * dive;

  const pos: Vec3 = [
    dist * Math.cos(el) * Math.sin(az),
    dist * Math.sin(el),
    dist * Math.cos(el) * Math.cos(az),
  ];
  const fwd = normalize([-pos[0], -pos[1], -pos[2]]);
  const right0 = normalize(cross(fwd, [0, 1, 0]));
  const up0 = cross(right0, fwd);
  const cr = Math.cos(roll);
  const sr = Math.sin(roll);
  const right: Vec3 = [
    right0[0] * cr + up0[0] * sr,
    right0[1] * cr + up0[1] * sr,
    right0[2] * cr + up0[2] * sr,
  ];
  const up: Vec3 = [
    up0[0] * cr - right0[0] * sr,
    up0[1] * cr - right0[1] * sr,
    up0[2] * cr - right0[2] * sr,
  ];
  return { pos, fwd, right, up, fov };
}

export interface Envelopes {
  starR: number;
  starGlow: number;
  mass: number;
  diskK: number;
  diskFront: number;
  jetK: number;
  /** Screen-space collapse flash, 0 when effects are suppressed. */
  flash: number;
  shock1: { radius: number; width: number; k: number };
  shock2: { radius: number; k: number };
  glow: number;
  fade: number;
}

/** Port of the envelope half of Scene.advance(). Shock radii are in reference pixels. */
export function envelopesAt(tEnv: number, effects: boolean): Envelopes {
  const t = tEnv;
  const kCol = smooth((t - T_COLLAPSE0) / (T_COLLAPSE1 - T_COLLAPSE0));
  const starR = t < T_COLLAPSE1 ? (2.2 + 0.08 * Math.sin(t * 6)) * (1 - Math.pow(kCol, 2.2)) : 0;
  const starGlow = 1 + 3 * kCol;
  const mass = smooth((t - T_COLLAPSE1) / (T_MASS1 - T_COLLAPSE1));
  const diskK = smooth((t - T_DISK0) / (T_DISK1 - T_DISK0));
  const diskFront = lerp(R_OUT, R_IN - 0.1, smooth((t - T_DISK0) / (T_DISK1 - T_DISK0 + 0.5)));
  const jetK = smooth((t - T_JET) / 1.5);

  let flash = 0;
  let glow = 1;
  const shock1 = { radius: 0, width: 1, k: 0 };
  const shock2 = { radius: 0, k: 0 };
  const ts = t - T_COLLAPSE1;
  if (effects && ts >= 0) {
    flash = Math.exp(-ts / 0.12);
    glow += 1.5 * flash;
    shock1.radius = 90 + 1700 * ts;
    shock1.width = 14 + 30 * ts;
    shock1.k = Math.exp(-ts / 0.35);
    const ts2 = ts - 0.12;
    if (ts2 > 0) {
      shock2.radius = 950 * ts2;
      shock2.k = smooth(ts2 / 0.08) * (1 - smooth((ts2 - 0.6) / 0.6));
    }
  }
  const fade = smooth(t / 0.5) * (1 - smooth((t - T_FADE) / (CYCLE - T_FADE)));
  return { starR, starGlow, mass, diskK, diskFront, jetK, flash, shock1, shock2, glow, fade };
}

/** Collapse shake: kicked to 16 when t_sim crosses T_COLLAPSE1, decays ×0.8 per 1/30 s. */
export class Shake {
  private amount = 0;
  dx = 0;
  dy = 0;
  split = 0;

  reset() {
    this.amount = 0;
    this.dx = this.dy = this.split = 0;
  }

  step(prevTEnv: number, tEnv: number, dtReal: number, effects: boolean) {
    if (!effects) {
      this.reset();
      return;
    }
    if (prevTEnv < T_COLLAPSE1 && T_COLLAPSE1 <= tEnv) this.amount = 16;
    if (this.amount > 0.3) {
      const s = Math.round(this.amount);
      const ry = Math.floor(s / 3) + 1;
      this.dy = randInt(-ry, ry);
      this.dx = randInt(-s, s);
      this.split = Math.max(1, Math.floor(s / 4));
      this.amount *= Math.pow(0.8, dtReal * 30);
    } else {
      this.amount = 0;
      this.dx = this.dy = this.split = 0;
    }
  }
}

function randInt(lo: number, hi: number) {
  return lo + Math.floor(Math.random() * (hi - lo + 1));
}
