"use client";

import type { ReactNode } from "react";
import { C, Frame, Label } from "../schematics/primitives";
import { Cursor, DemoStage, lerp, seg } from "./DemoStage";

// Livepane: sunlight on the desktop wall, scrubbed through the day from the menu-bar panel,
// then a switch to Koi Pond and a rotation to Lighthouse. Layout follows the app's panel.js/panel.css
// (a 344 px panel drawn at 1.5×).

const D = 16;
const TAU = Math.PI * 2;
const RISE = 313; // 05:13 in Munich on 21 June
const SET = 1277; // 21:17
const M0 = 520; // 08:40
const M1 = 1170; // 19:30

// panel geometry (viewBox units)
const PX = 1000;
const PW = 520;
const PY = 76;
const CX = PX + 18;
const CW = PW - 36;
const S0 = PY + 330; // day slider top
const knobX = (m: number) => CX + (CW * m) / 1440;
const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(Math.floor(m % 60)).padStart(2, "0")}`;
const icon = {
  fill: "none",
  stroke: C.text2,
  strokeWidth: 2.4,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

/* ---------- wallpapers, each drawn on the full 1600×1000 wall ---------- */

function Blinds({ t, day }: { t: number; day: number }) {
  const drift = Math.sin((TAU * t) / D);
  const cx = lerp(430, 700, day) + drift * 14;
  const cy = lerp(390, 560, day) + drift * 6;
  const skew = lerp(-22, 18, day);
  const slats = (fill: string, o: number) => (
    <g opacity={o} filter="url(#lp-soft)">
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <g key={i}>
          <rect x={-250} y={-200 + i * 52} width={236} height={30} fill={fill} />
          <rect x={14} y={-200 + i * 52} width={236} height={30} fill={fill} />
        </g>
      ))}
    </g>
  );
  return (
    <g>
      <rect width={1600} height={1000} fill={C.elevated} />
      <rect width={1600} height={1000} fill="url(#lp-plaster)" />
      <rect width={1600} height={1000} fill="url(#lp-room)" opacity={lerp(1, 0.55, day)} />
      <ellipse cx={cx} cy={cy} rx={560} ry={400} fill="url(#lp-glow)" opacity={lerp(0.6, 0.9, day)} />
      <g transform={`translate(${cx} ${cy}) skewX(${skew}) scale(${lerp(1, 1.18, day)} ${lerp(1, 0.86, day)})`}>
        {slats(C.cream, 0.72 * (1 - day))}
        {slats(C.amber, 0.78 * day)}
      </g>
      <rect y={936} width={1600} height={64} fill={C.surface} />
    </g>
  );
}

function Koi({ x, y, a, fill }: { x: number; y: number; a: number; fill: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${(a * 180) / Math.PI})`}>
      <path d="M-38 0 L-74 -20 L-64 0 L-74 20 Z" fill={fill} opacity={0.8} />
      <ellipse rx={48} ry={16} fill={fill} />
      <ellipse cx={14} cy={-3} rx={12} ry={7} fill={C.cream} opacity={0.75} />
    </g>
  );
}

function KoiPond({ t }: { t: number }) {
  const fish = [
    { cx: 760, cy: 520, rx: 380, ry: 190, n: 1, o: 0, fill: C.disk },
    { cx: 700, cy: 480, rx: 260, ry: 260, n: -1, o: 2.2, fill: C.amber },
    { cx: 860, cy: 560, rx: 460, ry: 150, n: 1, o: 4, fill: C.cream },
  ];
  return (
    <g>
      <rect width={1600} height={1000} fill={C.void} />
      <rect width={1600} height={1000} fill="url(#lp-pond)" />
      {[0, 0.33, 0.66].map((off, i) => {
        const p = ((t * 2) / D + off) % 1;
        return <circle key={i} cx={[520, 1060, 820][i]} cy={[700, 360, 620][i]} r={20 + 170 * p} fill="none" stroke={C.ice} strokeWidth={3} opacity={(1 - p) * 0.35} />;
      })}
      {fish.map((f, i) => {
        const a = (TAU * t * f.n) / D + f.o;
        const x = f.cx + f.rx * Math.cos(a);
        const y = f.cy + f.ry * Math.sin(a);
        const head = Math.atan2(f.ry * Math.cos(a) * f.n, -f.rx * Math.sin(a) * f.n);
        return <Koi key={i} x={x} y={y} a={head} fill={f.fill} />;
      })}
      {[
        [250, 230, 96],
        [1380, 290, 74],
        [1300, 790, 118],
        [230, 820, 84],
      ].map(([x, y, r]) => (
        // a lily pad: a circle with a notch cut to its centre
        <path
          key={x}
          d={`M${x} ${y} L${x + r * Math.cos(0.16)} ${y + r * Math.sin(0.16)} A${r} ${r} 0 1 1 ${x + r * Math.cos(-0.16)} ${y + r * Math.sin(-0.16)} Z`}
          fill={C.lineStrong}
          opacity={0.9}
        />
      ))}
      <ellipse cx={1270} cy={770} rx={26} ry={18} fill={C.bio} />
      <circle cx={1262} cy={758} r={5} fill={C.void} />
      <circle cx={1280} cy={758} r={5} fill={C.void} />
    </g>
  );
}

const WAVE = "~~  ~   ~~~  ~ ";
function Lighthouse({ t }: { t: number }) {
  const lx = 1110;
  const ly = 376;
  const swing = -165 + 28 * Math.sin((TAU * t * 2) / D);
  const boat = 260 + 420 * ((t / D) % 1);
  return (
    <g>
      <rect width={1600} height={1000} fill="url(#lp-night)" />
      {[
        [180, 140, "*"],
        [420, 220, "."],
        [690, 120, "."],
        [880, 250, "*"],
        [1340, 150, "."],
        [1480, 260, "*"],
        [300, 330, "."],
      ].map(([x, y, ch]) => (
        <Label key={`${x}`} x={x as number} y={y as number} size={22} mono fill={C.muted}>
          {ch}
        </Label>
      ))}
      <g transform={`rotate(${swing} ${lx} ${ly})`}>
        <path d={`M${lx} ${ly} L${lx + 1500} ${ly - 120} L${lx + 1500} ${ly + 120} Z`} fill="url(#lp-beam)" />
      </g>
      <circle cx={lx} cy={ly} r={20} fill={C.cream} />
      {["/^\\", "|=|", "| |", "|=|", "| |", "/| |\\", "/_|_|_\\"].map((row, i) => (
        <Label key={i} x={lx} y={ly + 48 + i * 40} size={36} mono anchor="middle" fill={C.text2}>
          {row}
        </Label>
      ))}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const unit = 15 * 16;
        const off = ((t / D) * unit * (i % 2 ? 2 : 1)) % unit;
        return (
          <text
            key={i}
            x={-unit + off * (i % 2 ? -1 : 1) + unit * (i % 2)}
            y={690 + i * 44}
            textLength={unit * 9}
            lengthAdjust="spacing"
            fill={i % 2 ? C.ice : C.doppler}
            opacity={0.4 + i * 0.07}
            fontSize={26}
            style={{ fontFamily: "var(--font-mono)" }}
          >
            {WAVE.repeat(9)}
          </text>
        );
      })}
      <Label x={boat} y={720} size={26} mono fill={C.text2}>
        {"__|\\__"}
      </Label>
    </g>
  );
}

/** Simple stills for the tiles of wallpapers the loop doesn't visit. */
function Still({ kind }: { kind: string }) {
  const wall = <rect width={1600} height={1000} fill={C.elevated} />;
  if (kind === "komorebi")
    return (
      <g>
        {wall}
        <g fill={C.amber} opacity={0.5} filter="url(#lp-soft)">
          {[
            [400, 300, 90],
            [640, 420, 60],
            [520, 600, 120],
            [900, 380, 80],
            [1100, 620, 70],
            [780, 700, 50],
          ].map(([x, y, r]) => (
            <circle key={x} cx={x} cy={y} r={r} />
          ))}
        </g>
      </g>
    );
  if (kind === "prism")
    return (
      <g>
        {wall}
        <g transform="skewX(-20)" opacity={0.6}>
          {[C.ice, C.cream, C.amber, C.disk].map((f, i) => (
            <rect key={i} x={760 + i * 90} y={0} width={90} height={1000} fill={f} />
          ))}
        </g>
      </g>
    );
  if (kind === "shoji")
    return (
      <g>
        {wall}
        <g fill={C.cream} opacity={0.55} filter="url(#lp-soft)">
          {[0, 1, 2, 3].flatMap((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={460 + c * 230} y={170 + r * 170} width={200} height={140} />))}
        </g>
      </g>
    );
  if (kind === "nebula")
    return (
      <g>
        <rect width={1600} height={1000} fill={C.void} />
        <circle cx={600} cy={380} r={520} fill="url(#lp-neb-a)" />
        <circle cx={1120} cy={620} r={460} fill="url(#lp-neb-b)" />
      </g>
    );
  return (
    <g>
      <rect width={1600} height={1000} fill={C.inset} />
      <rect x={260} y={140} width={1080} height={640} fill={C.void} stroke={C.lineStrong} strokeWidth={24} />
      {[
        [400, 300],
        [560, 520],
        [760, 260],
        [980, 600],
        [1180, 360],
        [640, 700],
      ].map(([x, y]) => (
        <ellipse key={x} cx={x} cy={y} rx={12} ry={22} fill={C.ice} opacity={0.6} />
      ))}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <circle key={i} cx={320 + i * 160} cy={180 + Math.sin(i) * 30} r={22} fill={C.amber} />
      ))}
    </g>
  );
}

/** A wallpaper inside a rectangle (panel preview and tiles), cropped like the app's 16:9 thumbs. */
function Mini({ x, y, w, h, r, id, children }: { x: number; y: number; w: number; h: number; r: number; id: string; children: ReactNode }) {
  return (
    <g>
      <clipPath id={id}>
        <rect x={x} y={y} width={w} height={h} rx={r} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <svg x={x} y={y} width={w} height={h} viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
          {children}
        </svg>
      </g>
      <rect x={x} y={y} width={w} height={h} rx={r} fill="none" stroke={C.lineStrong} strokeWidth={1.5} />
    </g>
  );
}

/* ---------- the menu-bar panel ---------- */

function Switch({ x, y, on }: { x: number; y: number; on: number }) {
  return (
    <g>
      <rect x={x} y={y} width={48} height={27} rx={13.5} fill={on > 0.5 ? C.ice : C.lineStrong} />
      <circle cx={x + lerp(13.5, 34.5, on)} cy={y + 13.5} r={10.5} fill={C.text} />
    </g>
  );
}

function Row({ y, o, glyph, text, right, on }: { y: number; o: number; glyph: ReactNode; text: string; right?: string; on?: number }) {
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      <rect x={CX} y={y} width={CW} height={48} rx={15} fill={C.elevated} />
      <g transform={`translate(${CX + 30} ${y + 24})`}>{glyph}</g>
      <Label x={CX + 56} y={y + 31} size={19}>
        {text}
      </Label>
      {right && (
        <Label x={CX + CW - 18} y={y + 31} size={18} anchor="end" fill={C.muted}>
          {right}
        </Label>
      )}
      {on != null && <Switch x={CX + CW - 66} y={y + 10.5} on={on} />}
    </g>
  );
}

const TILES = [
  { id: "blinds", name: "Blinds" },
  { id: "komorebi", name: "Komorebi" },
  { id: "prism", name: "Prism" },
  { id: "shoji", name: "Shoji" },
  { id: "koipond", name: "Koi Pond" },
  { id: "nebula", name: "Nebula" },
  { id: "rainy", name: "Rainy Window" },
  { id: "lighthouse", name: "Lighthouse" },
];
const tileAt = (i: number, dy: number) => ({
  x: CX - 6 + (i % 4) * 127,
  y: S0 + 156 + Math.floor(i / 4) * 100 - dy,
});
const CHIPS = (
  [
    ["All", 54],
    ["Light & Shadow", 148],
    ["Ambient", 88],
    ["Scenes", 80],
    ["Pixel", 66],
  ] as const
).map(([c, w], i, all) => ({
  c,
  w,
  x: CX + all.slice(0, i).reduce((sum, [, cw]) => sum + cw + 6, 0),
}));

function LivePanel({ minute, held, koi, wall }: { minute: number; held: number; koi: number; wall: ReactNode }) {
  const dy = 96 * koi;
  const h = 866 - dy - 108 * koi;
  const name = koi > 0.5 ? "Koi Pond" : "Blinds";
  const kx = knobX(minute);
  return (
    <g>
      <clipPath id="lp-panel">
        <rect x={PX} y={PY} width={PW} height={h} rx={33} />
      </clipPath>
      <rect x={PX} y={PY} width={PW} height={h} rx={33} fill={C.surface} stroke={C.lineStrong} strokeWidth={2} />
      <g clipPath="url(#lp-panel)">
        <Label x={CX} y={PY + 38} size={22} weight={700}>
          {name}
        </Label>
        <g opacity={held * (1 - koi)}>
          <rect x={CX + CW - 92} y={PY + 16} width={92} height={28} rx={14} fill={C.elevated} />
          <path d={`M${CX + CW - 74} ${PY + 26} a7 7 0 1 1 -0.5 6 M${CX + CW - 75} ${PY + 22} v5 h5`} {...icon} strokeWidth={2} stroke={C.text} />
          <Label x={CX + CW - 14} y={PY + 36} size={16} weight={600} anchor="end">
            Reset
          </Label>
        </g>
        <Mini x={CX} y={PY + 54} w={CW} h={272} r={18} id="lp-prev">
          {wall}
        </Mini>

        <g opacity={1 - koi}>
          <rect x={CX} y={S0 + 39} width={CW} height={12} rx={6} fill="url(#lp-day)" />
          {[RISE, SET].map((m) => (
            <rect key={m} x={knobX(m)} y={S0 + 56} width={1.5} height={9} fill={C.text2} />
          ))}
          <Label x={CX} y={S0 + 84} size={13} fill={C.text2}>
            00:00
          </Label>
          <Label x={CX + CW} y={S0 + 84} size={13} fill={C.text2} anchor="end">
            24:00
          </Label>
          <Label x={knobX(RISE)} y={S0 + 84} size={13} fill={C.text2} anchor="middle">
            ↑ 05:13
          </Label>
          <Label x={knobX(SET) + 8} y={S0 + 84} size={13} fill={C.text2} anchor="end">
            ↓ 21:17
          </Label>
          <circle cx={kx} cy={S0 + 45} r={28 * (1 + 0.14 * held)} fill={C.amber} opacity={0.28 + 0.12 * held} />
          <circle cx={kx} cy={S0 + 45} r={16} fill={C.amber} stroke={C.text} strokeWidth={4.5} />
          <rect x={kx - 36} y={S0 + 1} width={72} height={26} rx={13} fill={C.text} />
          <Label x={kx} y={S0 + 20} size={15} fill={C.void} anchor="middle">
            {hhmm(minute)}
          </Label>
        </g>

        <g transform={`translate(0 ${-dy})`}>
          {CHIPS.map(({ c, w, x }, i) => {
            return (
              <g key={c}>
                {i === 0 && <rect x={x} y={S0 + 111} width={w} height={33} rx={16.5} fill={C.elevated} />}
                <Label x={x + w / 2} y={S0 + 133} size={16} weight={600} anchor="middle" fill={i === 0 ? C.text : C.text2}>
                  {c}
                </Label>
              </g>
            );
          })}
        </g>
        {TILES.map((tile, i) => {
          const { x, y } = tileAt(i, dy);
          const sel = tile.id === (koi > 0.5 ? "koipond" : "blinds");
          return (
            <g key={tile.id}>
              {sel && <rect x={x} y={y} width={115} height={70} rx={15} fill="none" stroke={C.text} strokeWidth={3} />}
              <Mini x={x + 6} y={y + 6} w={103} h={58} r={9} id={`lp-t${i}`}>
                {tile.id === "blinds" ? (
                  <Blinds t={4} day={0.2} />
                ) : tile.id === "koipond" ? (
                  <KoiPond t={3} />
                ) : tile.id === "lighthouse" ? (
                  <Lighthouse t={2} />
                ) : (
                  <Still kind={tile.id} />
                )}
              </Mini>
              <Label x={x + 6} y={y + 89} size={15} fill={C.text2}>
                {tile.name}
              </Label>
            </g>
          );
        })}
        <g transform={`translate(0 ${-dy})`}>
          <Row y={S0 + 362} o={1 - koi} on={1 - held} text="Follow the sun" glyph={<SunGlyph />} />
          <Row y={S0 + 416} o={1 - koi} text="Munich" right="05:13–21:17" glyph={<path d="M0 9 C-7 2 -8 -2 -8 -4 A8 8 0 0 1 8 -4 C8 -2 7 2 0 9 Z" fill={C.text2} />} />
          <Row y={S0 + 470} o={1 - koi} on={0} text="Overcast" glyph={<path d="M-8 6 H6 A5 5 0 0 0 6 -4 A7 7 0 0 0 -7 -2 A4 4 0 0 0 -8 6 Z" fill={C.text2} />} />
        </g>
        <Row y={S0 + 362 - 96} o={koi} on={1} text="Frog on a lily pad" glyph={<path d="M-9 -4 H1 M5 -4 H9 M-9 5 H-5 M-1 5 H9" {...icon} />} />
      </g>
    </g>
  );
}

function SunGlyph() {
  return (
    <g>
      <circle r={5} fill={C.text2} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const a = (i * TAU) / 8;
        return (
          <line key={i} x1={Math.cos(a) * 8} y1={Math.sin(a) * 8} x2={Math.cos(a) * 11} y2={Math.sin(a) * 11} stroke={C.text2} strokeWidth={2} strokeLinecap="round" />
        );
      })}
    </g>
  );
}

function Caption({ text, o }: { text: string; o: number }) {
  if (o <= 0) return null;
  const w = text.length * 13.4 + 52;
  return (
    <g opacity={o}>
      <rect x={96} y={852} width={w} height={56} rx={12} fill={C.surface} stroke={C.lineStrong} strokeWidth={2} />
      <Label x={96 + w / 2} y={889} size={26} anchor="middle">
        {text}
      </Label>
    </g>
  );
}

/* ---------- the loop ---------- */

type Move = { a: number; b: number; to: [number, number] };

export function LivepaneDemo() {
  return (
    <DemoStage duration={D} still={6.8}>
      {(t) => {
        const drag = seg(t, 5.8, 7.2);
        const minute = t < 15.3 ? lerp(M0, M1, drag) : M0; // panel and clock
        const day = t < 12 ? drag : 0; // the wall is hidden behind other wallpapers when this resets
        const held = t < 12.6 ? seg(t, 5.7, 5.9) : 0;
        const koi = t < 12.6 ? seg(t, 9.0, 10.0) : 0;
        const open = seg(t, 3.5, 4.5) - seg(t, 11.6, 12.5);

        const wB = 1 - seg(t, 9.0, 10.0) + seg(t, 15.0, 15.6);
        const wK = seg(t, 9.0, 10.0) - seg(t, 12.8, 13.8);
        const wL = seg(t, 12.8, 13.8) - seg(t, 15.0, 15.6);
        const wall = (
          <>
            {wB > 0 && (
              <g opacity={Math.min(1, wB)}>
                <Blinds t={t} day={day} />
              </g>
            )}
            {wK > 0 && (
              <g opacity={wK}>
                <KoiPond t={t} />
              </g>
            )}
            {wL > 0 && (
              <g opacity={wL}>
                <Lighthouse t={t} />
              </g>
            )}
          </>
        );

        // cursor: icon, knob, drag, Koi Pond tile, icon again, away
        const koiTile = tileAt(4, 0);
        const moves: Move[] = [
          { a: 2.4, b: 3.3, to: [1306, 30] },
          { a: 4.8, b: 5.6, to: [knobX(M0), S0 + 45] },
          { a: 5.8, b: 7.2, to: [knobX(M1), S0 + 45] },
          { a: 8.0, b: 8.8, to: [koiTile.x + 58, koiTile.y + 36] },
          { a: 10.8, b: 11.5, to: [1306, 30] },
          { a: 11.9, b: 12.6, to: [1180, 320] },
        ];
        let [cx, cy] = [760, 560];
        for (const m of moves) {
          const k = seg(t, m.a, m.b);
          cx = lerp(cx, m.to[0], k);
          cy = lerp(cy, m.to[1], k);
        }
        const co = seg(t, 2.1, 2.5) - seg(t, 12.0, 12.5);
        const click = (a: number) => seg(t, a, a + 0.1) - seg(t, a + 0.1, a + 0.25);
        const press = click(3.4) + click(8.9) + click(11.6) + (seg(t, 5.6, 5.7) - seg(t, 7.3, 7.45));
        const mb = seg(t, 3.4, 3.5) - seg(t, 11.6, 11.7);

        const cap = (a: number, b: number) => seg(t, a, a + 0.3) - seg(t, b, b + 0.3);

        return (
          <Frame label="Livepane demo: sunlight on a desktop wall moves through the day from the menu-bar panel, then the wallpaper switches to a koi pond and a lighthouse">
            <defs>
              <filter id="lp-soft" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation={6} />
              </filter>
              <linearGradient id="lp-plaster" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={C.surface} stopOpacity={0.5} />
                <stop offset="1" stopColor={C.void} stopOpacity={0.35} />
              </linearGradient>
              <radialGradient id="lp-room" cx="35%" cy="35%" r="80%">
                <stop offset="0" stopColor={C.cream} stopOpacity={0.14} />
                <stop offset="1" stopColor={C.cream} stopOpacity={0} />
              </radialGradient>
              <radialGradient id="lp-glow">
                <stop offset="0" stopColor={C.amber} stopOpacity={0.35} />
                <stop offset="1" stopColor={C.amber} stopOpacity={0} />
              </radialGradient>
              <radialGradient id="lp-pond" cx="40%" cy="38%" r="75%">
                <stop offset="0" stopColor={C.doppler} stopOpacity={0.55} />
                <stop offset="0.6" stopColor={C.doppler} stopOpacity={0.18} />
                <stop offset="1" stopColor={C.void} stopOpacity={0} />
              </radialGradient>
              <linearGradient id="lp-night" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={C.void} />
                <stop offset="0.6" stopColor={C.inset} />
                <stop offset="1" stopColor={C.surface} />
              </linearGradient>
              <linearGradient id="lp-beam" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor={C.cream} stopOpacity={0.4} />
                <stop offset="1" stopColor={C.cream} stopOpacity={0} />
              </linearGradient>
              <radialGradient id="lp-neb-a">
                <stop offset="0" stopColor={C.doppler} stopOpacity={0.7} />
                <stop offset="1" stopColor={C.doppler} stopOpacity={0} />
              </radialGradient>
              <radialGradient id="lp-neb-b">
                <stop offset="0" stopColor={C.disk} stopOpacity={0.55} />
                <stop offset="1" stopColor={C.disk} stopOpacity={0} />
              </radialGradient>
              <linearGradient id="lp-day">
                {[
                  [0, C.doppler],
                  [RISE / 1440 - 0.03, C.doppler],
                  [RISE / 1440, C.disk],
                  [RISE / 1440 + 0.04, C.amber],
                  [RISE / 1440 + 0.11, C.ice],
                  [SET / 1440 - 0.09, C.ice],
                  [SET / 1440 - 0.03, C.amber],
                  [SET / 1440, C.disk],
                  [SET / 1440 + 0.05, C.doppler],
                  [1, C.doppler],
                ].map(([o, c]) => (
                  <stop key={o as number} offset={o as number} stopColor={c as string} />
                ))}
              </linearGradient>
            </defs>

            {wall}

            <rect width={1600} height={58} fill={C.void} opacity={0.6} />
            <rect x={1286} y={12} width={40} height={34} rx={8} fill={C.text} opacity={0.22 * mb} />
            <rect x={1297} y={20} width={18} height={18} rx={5} fill={C.text} />
            <Label x={1536} y={38} size={21} anchor="end" fill={C.text}>
              {`Sun 21 Jun  ${hhmm(minute)}`}
            </Label>

            {open > 0 && (
              <g opacity={open} transform={`translate(0 ${lerp(-36, 0, open)})`}>
                <LivePanel minute={minute} held={held} koi={koi} wall={wall} />
              </g>
            )}

            <Caption text="Sunlight that follows the sun" o={cap(0.6, 2.6)} />
            <Caption text="Lives in the menu bar" o={cap(3.6, 5.4)} />
            <Caption text="Scrub through the day" o={cap(5.9, 8.1)} />
            <Caption text="Four collections, one click" o={cap(9.0, 11.0)} />
            <Caption text="Rotates hourly, daily or at login" o={cap(12.9, 15.0)} />

            {co > 0 && <Cursor x={cx} y={cy} press={Math.min(1, press)} o={co} />}
          </Frame>
        );
      }}
    </DemoStage>
  );
}
