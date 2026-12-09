"use client";

import type { ReactNode } from "react";
import { C, Frame, Label, Panel } from "../schematics/primitives";
import { Cursor, DemoStage, lerp, seg } from "./DemoStage";

// Iris: ask about the screen from the top panel, the companion cursor flies to the answer
// and boxes it, then Esc tucks everything away. Redrawn from the app's Widget and Overlay.

type P = { x: number; y: number };

const QUESTION = "Which of these export options keeps my layers?";
const ANSWER = [
  ["PSD.", "It's", "the", "only", "one", "here", "that", "keeps", "every", "layer,"],
  ["so", "you", "can", "edit", "later."],
];

const PX = 360;
const PW = 880;
const PY = 64;
const INPUT = 80;
const TOOLBAR = 68;
const BAR_H = INPUT + TOOLBAR;
const CHAT_H = 360;

const MOUSE: P = { x: 1300, y: 560 };
const HOME: P = { x: MOUSE.x + 34, y: MOUSE.y + 40 };
const ROWS = [
  ["PNG", "Flattened image, transparent background"],
  ["JPEG", "Flattened image, smallest file"],
  ["PDF", "Print ready, layers merged"],
  ["PSD", "Layered file for other editors"],
];
const ROW0 = 556;
const ROW_H = 58;
const PSD_Y = ROW0 + 3 * ROW_H;
const TARGET: P = { x: 842, y: PSD_Y + 12 };

/** 0 → 1 → 0 around `a`: used to swap one text for another with a quick dip. */
const dip = (t: number, a: number) => seg(t, a - 0.2, a) - seg(t, a, a + 0.3);
const fade = (t: number, a: number, b: number) => seg(t, a, a + 0.3) - seg(t, b - 0.3, b);

/** The companion's arced flight (Overlay.tsx flightAt): a quadratic lifted by min(len·0.22, 140). */
function arc(from: P, to: P, e: number): P {
  const d = { x: to.x - from.x, y: to.y - from.y };
  const len = Math.hypot(d.x, d.y) || 1;
  const lift = Math.min(len * 0.22, 140);
  const ctrl = { x: (from.x + to.x) / 2 - (d.y / len) * lift * 0.2, y: (from.y + to.y) / 2 - lift + (d.x / len) * lift * 0.2 };
  const a = { x: lerp(from.x, ctrl.x, e), y: lerp(from.y, ctrl.y, e) };
  const b = { x: lerp(ctrl.x, to.x, e), y: lerp(ctrl.y, to.y, e) };
  return { x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e) };
}

/** Lucide-style 24-unit icon placed with its centre at (x, y). */
function Icon({ x, y, s = 1.25, children, fill = "none", color = C.text2 }: { x: number; y: number; s?: number; children: ReactNode; fill?: string; color?: string }) {
  return (
    <g transform={`translate(${x - 12 * s} ${y - 12 * s}) scale(${s})`} fill={fill} stroke={fill === "none" ? color : "none"} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" color={color}>
      {children}
    </g>
  );
}

function Key({ x, y, w = 34, children, o = 1 }: { x: number; y: number; w?: number; children: ReactNode; o?: number }) {
  return (
    <g opacity={o}>
      <rect x={x} y={y - 17} width={w} height={34} rx={8} fill={C.elevated} stroke={C.lineStrong} strokeWidth={1.5} />
      {children}
    </g>
  );
}

/** The blue triangle companion with its thinking dots or speaking ripples beside it. */
function Companion({ tip, t, thinking, speaking }: { tip: P; t: number; thinking: number; speaking: number }) {
  const k = 1.6;
  const side = { x: tip.x + 22 * k, y: tip.y + 14 * k };
  return (
    <g>
      <path
        d={`M${tip.x} ${tip.y} L${tip.x + 4 * k} ${tip.y + 17 * k} L${tip.x + 14.5 * k} ${tip.y + 9.5 * k} Z`}
        fill={C.doppler}
        stroke={C.text}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      {thinking > 0 && (
        <g opacity={thinking}>
          <rect x={side.x} y={side.y} width={64} height={34} rx={17} fill={C.void} />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={side.x + 17 + i * 15} cy={side.y + 17} r={4.5} fill={C.doppler} opacity={(Math.sin(t * 5 - i * 0.7) * 0.5 + 0.5) * 0.8 + 0.2} />
          ))}
        </g>
      )}
      {speaking > 0 &&
        [0, 1].map((i) => {
          const ph = (t * 1.5 + i * 0.5) % 1;
          return <circle key={i} cx={side.x} cy={side.y} r={5 + ph * 14} fill="none" stroke={C.doppler} strokeWidth={2.5} opacity={speaking * (1 - ph)} />;
        })}
    </g>
  );
}

function Caption({ text, o }: { text: string; o: number }) {
  if (o <= 0) return null;
  const w = text.length * 12 + 56;
  return (
    <g opacity={o}>
      <rect x={800 - w / 2} y={878} width={w} height={46} rx={23} fill={C.elevated} stroke={C.lineStrong} strokeWidth={1.5} />
      <Label x={800} y={909} size={22} fill={C.text2} anchor="middle">{text}</Label>
    </g>
  );
}

function ExportDialog() {
  return (
    <g>
      <Panel x={370} y={444} w={860} h={416} fill={C.surface} />
      <Label x={402} y={494} size={28} weight={600}>Export</Label>
      <Label x={402} y={528} size={20} fill={C.muted}>Harbour festival poster · 3 artboards, 14 layers</Label>
      {ROWS.map(([name, desc], i) => {
        const y = ROW0 + i * ROW_H;
        const on = i === 0;
        return (
          <g key={name}>
            {on && <rect x={388} y={y} width={824} height={52} rx={10} fill={C.elevated} />}
            <circle cx={420} cy={y + 26} r={10} fill="none" stroke={on ? C.text : C.muted} strokeWidth={2} />
            {on && <circle cx={420} cy={y + 26} r={5} fill={C.text} />}
            <Label x={448} y={y + 34} size={24} weight={600}>{name}</Label>
            <Label x={548} y={y + 34} size={20} fill={C.text2}>{desc}</Label>
          </g>
        );
      })}
      <rect x={984} y={800} width={112} height={42} rx={10} fill="none" stroke={C.lineStrong} strokeWidth={1.5} />
      <Label x={1040} y={828} size={20} fill={C.text2} anchor="middle">Cancel</Label>
      <rect x={1108} y={800} width={104} height={42} rx={10} fill={C.text} />
      <Label x={1160} y={828} size={20} fill={C.void} weight={600} anchor="middle">Export</Label>
    </g>
  );
}

function Toolbar({ y, chat }: { y: number; chat: number }) {
  const cy = y + TOOLBAR / 2;
  return (
    <g>
      <rect x={PX} y={y} width={PW} height={TOOLBAR} fill={C.inset} opacity={0.6} />
      <Icon x={404} y={cy} s={1.35} fill={C.text2}>
        <path d="M5.2 4.2 L20.6 10.9 Q21.3 11.2 20.6 11.6 L14.1 13.8 Q13.7 14.0 13.5 14.4 L11.3 21.3 Q11.0 22.0 10.6 21.3 Z" />
      </Icon>
      <Icon x={664} y={cy} color={C.text}>
        <rect width="18" height="18" x="3" y="3" rx="2" />
        <circle cx="9" cy="9" r="2" />
        <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
      </Icon>
      <circle cx={682} cy={cy - 16} r={4} fill={C.bio} />
      <Icon x={720} y={cy}>
        <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
        <circle cx="12" cy="12" r="3" />
      </Icon>
      <Icon x={776} y={cy} s={1.1} fill={C.text2}>
        <rect x="2" y="2" width="9" height="9" rx="3" />
        <rect x="13" y="2" width="9" height="9" rx="3" />
        <rect x="2" y="13" width="9" height="9" rx="3" />
        <rect x="13" y="13" width="9" height="9" rx="3" />
      </Icon>
      <rect x={816} y={cy - 14} width={2} height={28} fill={C.line} />
      <Icon x={858} y={cy}>
        <path d="M2 10v3M6 6v11M10 3v18M14 8v7M18 5v13M22 10v3" />
      </Icon>
      <g opacity={1 - chat}>
        <Label x={1158} y={cy + 8} size={22} fill={C.text2} anchor="end">History</Label>
        <Key x={1170} y={cy}>
          <Icon x={1187} y={cy} s={0.8}>
            <path d="M12 5v14M19 12l-7 7-7-7" />
          </Icon>
        </Key>
      </g>
      <g opacity={chat}>
        <Label x={1106} y={cy + 8} size={22} fill={C.text2} anchor="end">New Chat</Label>
        <Key x={1118} y={cy}>
          <Label x={1135} y={cy + 7} size={20} fill={C.text2} anchor="middle">⌘</Label>
        </Key>
        <Key x={1158} y={cy}>
          <Label x={1175} y={cy + 7} size={20} fill={C.text2} anchor="middle" mono>R</Label>
        </Key>
      </g>
    </g>
  );
}

function Thread({ t, o }: { t: number; o: number }) {
  if (o <= 0) return null;
  const bw = QUESTION.length * 11.4 + 44;
  const reading = fade(t, 4.4, 5.7);
  let n = 0;
  return (
    <g opacity={o}>
      <rect x={1208 - bw} y={168} width={bw} height={52} rx={20} fill={C.elevated} stroke={C.line} strokeWidth={1.5} />
      <Label x={1186} y={202} size={22} anchor="end">{QUESTION}</Label>
      <Icon x={1022} y={246} s={0.75} color={C.muted}>
        <rect width="18" height="18" x="3" y="3" rx="2" />
        <circle cx="9" cy="9" r="2" />
        <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
      </Icon>
      <Label x={1206} y={253} size={19} fill={C.muted} anchor="end">Used your screen</Label>
      {reading > 0 && (
        <Label x={392} y={300} size={22} fill={C.muted}>
          <tspan opacity={reading * (0.65 + 0.35 * Math.sin(t * 4))}>Reading your screen…</tspan>
        </Label>
      )}
      {ANSWER.map((line, li) => (
        <Label key={li} x={392} y={300 + li * 36} size={24}>
          {line.map((w, i) => {
            const at = 5.7 + n++ * 0.11;
            return (
              <tspan key={i} opacity={seg(t, at, at + 0.25)}>
                {(i ? " " : "") + w}
              </tspan>
            );
          })}
        </Label>
      ))}
    </g>
  );
}

export function IrisDemo() {
  return (
    <DemoStage duration={14} still={8.2}>
      {(t) => {
        const open = seg(t, 4, 5) * (1 - seg(t, 11.6, 12.6));
        const h = lerp(BAR_H, CHAT_H, open);
        const focus = seg(t, 1.4, 1.7) * (1 - seg(t, 12.6, 13));
        const typed = t >= 1.7 && t < 4 ? QUESTION.slice(0, Math.round(QUESTION.length * Math.min(1, (t - 1.7) / 1.9))) : "";
        const placeholder = t < 4 || t >= 12.1 ? "Ask anything about your screen" : "Ask follow-up";
        const phOp = (typed ? 0 : 1) * (1 - dip(t, 4) - dip(t, 12.1));
        const press = seg(t, 3.8, 3.9) - seg(t, 3.9, 4.15);
        const busy = fade(t, 4, 10.4);

        const marks = seg(t, 6.9, 7.6) * (1 - seg(t, 10.6, 11.4));
        const draw = seg(t, 6.9, 7.6);
        const pos = t < 10.8 ? arc(HOME, TARGET, seg(t, 5.8, 6.8)) : arc(TARGET, HOME, seg(t, 10.8, 11.8));
        const bob = Math.sin((t / 3.5) * Math.PI * 2) * 2;

        return (
          <Frame label="Iris demo: asked which export option keeps the layers, Iris answers in its panel, flies its cursor to PSD and boxes it, then Esc tucks it away">
            <ExportDialog />

            <rect x={384} y={PSD_Y - 3} width={832} height={58} rx={12} fill={C.doppler} opacity={0.14 * marks} />
            <rect x={384} y={PSD_Y - 3} width={832} height={58} rx={12} fill="none" stroke={C.doppler} strokeWidth={4} pathLength={1} strokeDasharray={`${draw} 1`} opacity={marks > 0 ? 1 - seg(t, 10.6, 11.4) : 0} />
            <g opacity={seg(t, 7.3, 7.6) * (1 - seg(t, 10.6, 11.4))}>
              <rect x={990} y={PSD_Y - 44} width={150} height={34} rx={10} fill={C.doppler} />
              <Label x={1065} y={PSD_Y - 20} size={19} fill={C.void} weight={600} anchor="middle">Keeps layers</Label>
            </g>

            <defs>
              <clipPath id="iris-panel">
                <rect x={PX} y={PY} width={PW} height={h} rx={24} />
              </clipPath>
            </defs>
            <Panel x={PX} y={PY} w={PW} h={h} r={24} fill={C.surface} />
            <g clipPath="url(#iris-panel)">
              <rect x={PX} y={PY} width={PW} height={INPUT} fill={C.elevated} opacity={0.6 + 0.4 * focus} />
              <Label x={392} y={PY + 48} size={24} fill={C.muted}>
                <tspan opacity={phOp}>{placeholder}</tspan>
              </Label>
              {typed && <Label x={392} y={PY + 48} size={24}>{typed}</Label>}
              <g opacity={1 - busy} transform={`translate(${1184} ${PY + 40}) scale(${1 - 0.1 * press}) translate(${-1184} ${-(PY + 40)})`}>
                <rect x={1160} y={PY + 16} width={48} height={48} rx={10} fill={press > 0.05 ? C.lineStrong : C.surface} stroke={C.lineStrong} strokeWidth={1.5} />
                <Icon x={1184} y={PY + 40} s={0.95} color={C.text}>
                  <path d="M20 4v7a4 4 0 0 1-4 4H4" />
                  <path d="m9 10-5 5 5 5" />
                </Icon>
              </g>
              <g opacity={busy}>
                <circle cx={1184} cy={PY + 40} r={20} fill={C.lineStrong} />
                <rect x={1177} y={PY + 33} width={14} height={14} rx={3} fill={C.text} />
              </g>
              <Thread t={t} o={seg(t, 4.3, 4.7) * (1 - seg(t, 11.2, 11.7))} />
              <Toolbar y={PY + h - TOOLBAR} chat={Math.min(1, Math.max(0, (open - 0.3) / 0.4))} />
            </g>

            <Cursor x={MOUSE.x} y={MOUSE.y} />
            <Companion tip={{ x: pos.x, y: pos.y + bob * (1 - fade(t, 5.4, 12.2)) }} t={t} thinking={fade(t, 4.2, 5.8)} speaking={fade(t, 6.8, 10.4)} />

            <Caption text="Ask about your screen" o={fade(t, 1.4, 3.9)} />
            <Caption text="It answers, then points" o={fade(t, 5.8, 10.2)} />
            <Caption text="Esc tucks it away" o={fade(t, 10.6, 12.9)} />
          </Frame>
        );
      }}
    </DemoStage>
  );
}
