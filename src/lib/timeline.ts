// Compressed opening: wall-clock seconds (t_real) are warped through the
// simulation keyframes of blackhole_clean.py so the 20 s cycle plays its
// collapse → flash → disk ignition → jets arc in 3.2 s, then settles into a
// slow perpetual orbit.

export const INTRO_DURATION = 3.2;
export const AMBIENT_SPEED = 0.12;
export const SETTLED_T = 11.2;
export const REDUCED_MOTION_T = 10.5;

/** UI beats (t_real). */
export const T_LAYOUT_START = 1.85; // canvas starts easing toward its hero position + veil
export const T_REVEAL = 2.5; // navigation and hero copy reveal

const KEYS: ReadonlyArray<readonly [number, number]> = [
  [0.0, 1.75],
  [0.45, 2.6],
  [0.9, 3.6],
  [1.85, 6.8],
  [2.5, 9.2],
  [3.2, 11.2],
];

// Monotone cubic Hermite (Fritsch–Carlson). The final tangent is pinned to the
// ambient speed so the hand-off into the 0.12× orbit is velocity-continuous.
const TANGENTS: number[] = (() => {
  const n = KEYS.length;
  const d: number[] = [];
  for (let k = 0; k < n - 1; k++) {
    d.push((KEYS[k + 1][1] - KEYS[k][1]) / (KEYS[k + 1][0] - KEYS[k][0]));
  }
  const m: number[] = new Array(n);
  m[0] = d[0];
  m[n - 1] = AMBIENT_SPEED;
  for (let k = 1; k < n - 1; k++) {
    m[k] = d[k - 1] * d[k] <= 0 ? 0 : (d[k - 1] + d[k]) / 2;
  }
  for (let k = 0; k < n - 1; k++) {
    if (d[k] === 0) {
      m[k] = 0;
      m[k + 1] = 0;
      continue;
    }
    const a = m[k] / d[k];
    const b = m[k + 1] / d[k];
    const s = a * a + b * b;
    if (s > 9) {
      const tau = 3 / Math.sqrt(s);
      m[k] = tau * a * d[k];
      m[k + 1] = tau * b * d[k];
    }
  }
  return m;
})();

/** t_real (0…3.2) → t_sim (1.75…11.2). */
export function warpIntro(tReal: number): number {
  const t = Math.min(Math.max(tReal, 0), INTRO_DURATION);
  let k = 0;
  while (k < KEYS.length - 2 && t > KEYS[k + 1][0]) k++;
  const [x0, y0] = KEYS[k];
  const [x1, y1] = KEYS[k + 1];
  const h = x1 - x0;
  const s = (t - x0) / h;
  const s2 = s * s;
  const s3 = s2 * s;
  return (
    (2 * s3 - 3 * s2 + 1) * y0 +
    (s3 - 2 * s2 + s) * h * TANGENTS[k] +
    (-2 * s3 + 3 * s2) * y1 +
    (s3 - s2) * h * TANGENTS[k + 1]
  );
}

export function smooth(x: number): number {
  const c = Math.min(Math.max(x, 0), 1);
  return c * c * (3 - 2 * c);
}

/** 0 → 1 as the canvas eases from full-screen to its settled hero placement. */
export function layoutProgress(tReal: number): number {
  return smooth((tReal - T_LAYOUT_START) / (INTRO_DURATION - T_LAYOUT_START));
}

export interface SimClock {
  /** Drives every envelope (collapse, mass, disk, jets, flash). Frozen once settled. */
  tEnv: number;
  /** Drives rotation, pulses, twinkle and camera azimuth. Keeps running at 0.12×. */
  tAnim: number;
}

export function introClock(tReal: number): SimClock {
  const t = warpIntro(tReal);
  return { tEnv: t, tAnim: t };
}

export function ambientClock(secondsSinceSettle: number): SimClock {
  return { tEnv: SETTLED_T, tAnim: SETTLED_T + AMBIENT_SPEED * secondsSinceSettle };
}

export function staticClock(): SimClock {
  return { tEnv: REDUCED_MOTION_T, tAnim: REDUCED_MOTION_T };
}
