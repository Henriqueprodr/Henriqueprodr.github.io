"use client";

import { Bar, C, Frame, Label, Panel } from "../schematics/primitives";
import { Cursor, DemoStage, lerp, seg } from "./DemoStage";

// BetterDock's AI-Native dock: mode strip (assistant · active mode capsule · other modes as
// circles) · divider · the mode's apps · divider · Smart Stack. The loop cycles the stack,
// switches Writing → Building from the strip, hovers Terminal for a window preview, then the
// dock switches itself back to Writing.

const DOCK = { x: 80, y: 804, w: 1440, h: 120 };
const CY = DOCK.y + DOCK.h / 2;
const D = 56; // mode circle diameter
const GAP = 10;
const STRIP_X = 170;
const TILE = 84;
const APPS_X = 716;
const STEP = 96;
const STACK = { x: 1224, y: 816, w: 272, h: 96 };

const GLYPHS: Record<string, string> = {
  sparkles: "M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z",
  pencil: "M5 19l1.5-5L16 4.5 19.5 8 10 17.5zM14 6.5l3.5 3.5",
  hammer: "M4 5h12v5H4zM10 10v10",
  book: "M4 5h7v14H4zM13 5h7v14h-7z",
  bubble: "M4 6h16v10H10l-4 4v-4H4z",
  tray: "M4 13l3-8h10l3 8v6H4zM4 13h5l1 2h4l1-2h5",
  cup: "M5 8h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10h2a2 2 0 0 1 0 4h-2",
};

type Mode = { id: string; name: string; glyph: string; color?: string; cap: number };
const MODES: Mode[] = [
  { id: "writing", name: "Writing", glyph: "pencil", color: C.amber, cap: 168 },
  { id: "building", name: "Building", glyph: "hammer", color: C.doppler, cap: 178 },
  { id: "studying", name: "Studying", glyph: "book", cap: D },
  { id: "social", name: "Social", glyph: "bubble", cap: D },
  { id: "admin", name: "Admin", glyph: "tray", cap: D },
  { id: "break", name: "Break", glyph: "cup", cap: D },
];

/** x and width of every mode when `active` leads the strip as a capsule. */
function stripLayout(active: string) {
  const order = [active, ...MODES.map((m) => m.id).filter((id) => id !== active)];
  const out: Record<string, { x: number; w: number }> = {};
  let x = STRIP_X;
  for (const id of order) {
    const w = id === active ? MODES.find((m) => m.id === id)!.cap : D;
    out[id] = { x, w };
    x += w + GAP;
  }
  return out;
}
const WRITING = stripLayout("writing");
const BUILDING = stripLayout("building");

const clamp = (v: number) => Math.min(1, Math.max(0, v));
/** Linear 0.3 s caption fade between a and b. */
const fade = (t: number, a: number, b: number) => clamp((t - a) / 0.3) * clamp((b - t) / 0.3);

function Glyph({ name, x, y, s = 1, stroke = C.text2, o = 1 }: { name: string; x: number; y: number; s?: number; stroke?: string; o?: number }) {
  return (
    <path
      d={GLYPHS[name]}
      transform={`translate(${x - 12 * s} ${y - 12 * s}) scale(${s})`}
      fill="none"
      stroke={stroke}
      strokeWidth={2.2 / s}
      strokeLinejoin="round"
      strokeLinecap="round"
      opacity={o}
    />
  );
}

function ModeItem({ mode, x, w, a }: { mode: Mode; x: number; w: number; a: number }) {
  const y = CY - D / 2;
  const id = `bd-mode-${mode.id}`;
  return (
    <g>
      <clipPath id={id}>
        <rect x={x} y={y} width={w} height={D} rx={D / 2} />
      </clipPath>
      <rect x={x} y={y} width={w} height={D} rx={D / 2} fill={C.elevated} stroke={C.line} strokeWidth={2} />
      {mode.color && <rect x={x} y={y} width={w} height={D} rx={D / 2} fill={mode.color} opacity={a} />}
      <Glyph name={mode.glyph} x={x + lerp(D / 2, 32, a)} y={CY} s={1.05} o={1 - a} />
      <Glyph name={mode.glyph} x={x + lerp(D / 2, 32, a)} y={CY} s={1.05} stroke={C.void} o={a} />
      <g clipPath={`url(#${id})`} opacity={clamp((a - 0.5) / 0.5)}>
        <Label x={x + 56} y={CY + 9} size={25} weight={600} fill={C.void}>
          {mode.name}
        </Label>
      </g>
    </g>
  );
}

function AppIcon({ app, x, y }: { app: string; x: number; y: number }) {
  const cx = x + TILE / 2;
  const cy = y + TILE / 2;
  const base = (fill: string) => <rect x={x} y={y} width={TILE} height={TILE} rx={20} fill={fill} stroke={C.lineStrong} strokeWidth={2} />;
  switch (app) {
    case "safari":
      return (
        <g>
          {base(C.elevated)}
          <circle cx={cx} cy={cy} r={27} fill="none" stroke={C.ice} strokeWidth={3} />
          <path d={`M${cx + 13} ${cy - 13}L${cx + 4} ${cy + 4}L${cx - 4} ${cy - 4}Z`} fill={C.amber} />
          <path d={`M${cx - 13} ${cy + 13}L${cx - 4} ${cy - 4}L${cx + 4} ${cy + 4}Z`} fill={C.text2} />
        </g>
      );
    case "notes":
      return (
        <g>
          {base(C.elevated)}
          <rect x={x + 2} y={y + 2} width={TILE - 4} height={18} rx={18} fill={C.amber} />
          <rect x={x + 2} y={y + 12} width={TILE - 4} height={10} fill={C.amber} />
          {[38, 52, 66].map((dy) => <Bar key={dy} x={x + 16} y={y + dy} w={dy === 66 ? 32 : 52} h={6} fill={C.muted} o={0.7} />)}
        </g>
      );
    case "pages":
      return (
        <g>
          {base(C.elevated)}
          <rect x={x + 22} y={y + 16} width={40} height={52} rx={4} fill={C.text} opacity={0.85} />
          <path d={`M${x + 58} ${y + 26}L${x + 36} ${y + 54}L${x + 33} ${y + 62}L${x + 41} ${y + 58}L${x + 63} ${y + 30}Z`} fill={C.amber} />
        </g>
      );
    case "obsidian":
      return (
        <g>
          {base(C.surface)}
          <path d={`M${cx} ${y + 14}L${cx + 22} ${cy - 4}L${cx + 10} ${y + 70}L${cx - 14} ${y + 64}L${cx - 20} ${cy - 2}Z`} fill={C.ice} opacity={0.75} />
          <path d={`M${cx} ${y + 14}L${cx + 10} ${y + 70}L${cx - 20} ${cy - 2}Z`} fill={C.text} opacity={0.35} />
        </g>
      );
    case "docs":
      return (
        <g>
          {base(C.elevated)}
          <rect x={x + 22} y={y + 14} width={40} height={56} rx={5} fill={C.doppler} />
          {[32, 42, 52].map((dy) => <Bar key={dy} x={x + 30} y={y + dy} w={dy === 52 ? 16 : 24} h={5} fill={C.text} o={0.9} />)}
        </g>
      );
    case "terminal":
      return (
        <g>
          {base(C.void)}
          <Label x={x + 16} y={y + 50} size={26} mono weight={600} fill={C.text2}>
            {">_"}
          </Label>
        </g>
      );
    case "vscode":
      return (
        <g>
          {base(C.elevated)}
          <path d={`M${x + 56} ${y + 14}L${x + 66} ${y + 20}V${y + 64}L${x + 56} ${y + 70}L${x + 24} ${y + 46}L${x + 16} ${y + 52}L${x + 12} ${y + 48}V${y + 36}L${x + 16} ${y + 32}L${x + 24} ${y + 38}Z`} fill={C.doppler} />
          <path d={`M${x + 56} ${y + 30}V${y + 54}L${x + 38} ${y + 42}Z`} fill={C.elevated} />
        </g>
      );
    case "xcode":
      return (
        <g>
          {base(C.elevated)}
          <circle cx={cx} cy={cy} r={26} fill="none" stroke={C.doppler} strokeWidth={2} opacity={0.7} />
          <Glyph name="hammer" x={cx} y={cy} s={1.9} stroke={C.ice} />
        </g>
      );
    default:
      // github
      return (
        <g>
          {base(C.void)}
          <circle cx={cx} cy={cy} r={25} fill={C.text} />
          <circle cx={cx} cy={cy + 3} r={12} fill={C.void} />
          <path d={`M${cx - 12} ${cy - 4}L${cx - 13} ${cy - 16}L${cx - 4} ${cy - 9}ZM${cx + 12} ${cy - 4}L${cx + 13} ${cy - 16}L${cx + 4} ${cy - 9}Z`} fill={C.void} />
        </g>
      );
  }
}

const WRITING_APPS = ["notes", "pages", "obsidian", "docs"];
const BUILDING_APPS = ["terminal", "vscode", "xcode", "github"];

function CalendarWidget({ dy, o }: { dy: number; o: number }) {
  const { x, y } = STACK;
  return (
    <g transform={`translate(0 ${dy})`} opacity={o}>
      <rect x={x + 14} y={y + 16} width={64} height={64} rx={15} fill={C.surface} stroke={C.line} strokeWidth={1.5} />
      <Label x={x + 46} y={y + 40} size={15} weight={700} fill={C.amber} anchor="middle">Tue</Label>
      <Label x={x + 46} y={y + 70} size={28} weight={400} anchor="middle">9</Label>
      <Label x={x + 92} y={y + 30} size={15} weight={600} fill={C.muted}>Up next</Label>
      <Label x={x + 92} y={y + 58} size={22} weight={600}>Design review</Label>
      <Label x={x + 92} y={y + 83} size={16} fill={C.text2}>2:30 PM · in 25 min</Label>
    </g>
  );
}

function NowPlayingWidget({ dy, o, t }: { dy: number; o: number; t: number }) {
  const { x, y } = STACK;
  return (
    <g transform={`translate(0 ${dy})`} opacity={o}>
      <rect x={x + 14} y={y + 16} width={64} height={64} rx={12} fill={C.surface} stroke={C.line} strokeWidth={1.5} />
      <circle cx={x + 46} cy={y + 48} r={22} fill="none" stroke={C.amber} strokeWidth={3} />
      <circle cx={x + 46} cy={y + 48} r={6} fill={C.cream} />
      <Label x={x + 92} y={y + 36} size={21} weight={600}>Paper Lanterns</Label>
      <Label x={x + 92} y={y + 60} size={16} fill={C.text2}>The Quiet Hours</Label>
      <Bar x={x + 92} y={y + 72} w={160} h={5} fill={C.line} o={1} />
      <Bar x={x + 92} y={y + 72} w={lerp(52, 92, t / 16)} h={5} fill={C.amber} o={1} />
    </g>
  );
}

/** `typed` 0–1 grows the last line, as if it's being written. */
function DocWindow({ o, typed }: { o: number; typed: number }) {
  const last = lerp(80, 520, typed);
  return (
    <g opacity={o}>
      <Panel x={300} y={170} w={1000} h={580} r={14} fill={C.surface} />
      <Label x={800} y={208} size={18} fill={C.muted} anchor="middle">Slow mornings — Pages</Label>
      <line x1={300} y1={228} x2={1300} y2={228} stroke={C.line} strokeWidth={2} />
      <Label x={420} y={312} size={40} weight={600}>On slow mornings</Label>
      {[362, 398, 434, 470, 530, 566, 602].map((y, i) => (
        <Bar key={y} x={420} y={y} w={[740, 700, 760, 420, 720, 750, 690][i]} h={12} fill={C.text2} o={0.35} />
      ))}
      <Bar x={420} y={638} w={last} h={12} fill={C.text2} o={0.35} />
      <rect x={420 + last + 8} y={630} width={3} height={28} rx={1.5} fill={C.amber} />
    </g>
  );
}

function EditorWindow({ o }: { o: number }) {
  const lines: [number, number, string][] = [
    [0, 220, C.doppler], [1, 380, C.text2], [1, 300, C.ice], [2, 260, C.text2], [2, 420, C.amber],
    [1, 120, C.text2], [0, 60, C.text2], [0, 0, C.text2], [0, 280, C.doppler], [1, 340, C.ice],
  ];
  return (
    <g opacity={o}>
      <Panel x={300} y={170} w={1000} h={580} r={14} fill={C.void} />
      <Label x={800} y={208} size={18} fill={C.muted} anchor="middle">DockLayout.swift — Visual Studio Code</Label>
      <line x1={300} y1={228} x2={1300} y2={228} stroke={C.line} strokeWidth={2} />
      <rect x={302} y={230} width={210} height={518} fill={C.surface} />
      {["Sources", "DockLayout.swift", "ModeStrip.swift", "Tiles.swift"].map((f, i) => (
        <Label key={f} x={326 + (i ? 16 : 0)} y={276 + i * 36} size={17} fill={i === 1 ? C.text : C.muted}>{f}</Label>
      ))}
      {lines.map(([indent, w, fill], i) => (
        <g key={i}>
          <Label x={566} y={282 + i * 40} size={16} mono fill={C.muted} anchor="end">{i + 12}</Label>
          {w > 0 && <Bar x={596 + indent * 36} y={270 + i * 40} w={w} h={13} fill={fill} o={0.75} />}
        </g>
      ))}
    </g>
  );
}

function PreviewCard({ o, cx }: { o: number; cx: number }) {
  const w = 460;
  const x = cx - w / 2;
  const y = 548 + 16 * (1 - o);
  const thumb = (tx: number, title: string, rows: number[]) => (
    <g>
      <rect x={tx} y={y + 58} width={200} height={124} rx={8} fill={C.void} stroke={C.line} strokeWidth={1.5} />
      {rows.map((w, i) => <Bar key={i} x={tx + 14} y={y + 76 + i * 18} w={w} h={7} fill={i === 0 ? C.ice : C.text2} o={0.6} />)}
      <Label x={tx} y={y + 210} size={17} fill={C.text2}>{title}</Label>
    </g>
  );
  return (
    <g opacity={o}>
      <Panel x={x} y={y} w={w} h={232} r={16} fill={C.elevated} />
      <Label x={x + 22} y={y + 38} size={20} weight={600}>Terminal</Label>
      <Label x={x + w - 22} y={y + 38} size={16} fill={C.muted} anchor="end">2 windows</Label>
      {thumb(x + 22, "build — zsh", [110, 150, 90, 130, 70, 120])}
      {thumb(x + 238, "server — zsh", [90, 160, 120, 60, 140, 100])}
    </g>
  );
}

function Caption({ text, o }: { text: string; o: number }) {
  if (o <= 0) return null;
  const w = text.length * 14.5 + 64;
  return (
    <g opacity={o}>
      <rect x={800 - w / 2} y={76} width={w} height={60} rx={30} fill={C.surface} stroke={C.lineStrong} strokeWidth={2} />
      <Label x={800} y={115} size={27} anchor="middle">{text}</Label>
    </g>
  );
}

export function BetterDockDemo() {
  return (
    <DemoStage duration={16} still={9.5}>
      {(t) => {
        // Writing → Building (from the strip) and back (on its own).
        const m = seg(t, 7.8, 8.8) * (1 - seg(t, 14.4, 15.4));
        const out = seg(t, 7.8, 8.4) * (1 - seg(t, 14.8, 15.4));
        const inn = seg(t, 8.2, 8.8) * (1 - seg(t, 14.4, 15.0));
        // Smart Stack: Calendar → Now Playing, then back. New widgets enter from the bottom.
        const s1 = seg(t, 3, 3.9);
        const s2 = seg(t, 14.4, 15.3);
        const calY = t < 10 ? -STACK.h * s1 : STACK.h * (1 - s2);
        const calO = t < 10 ? 1 - s1 : s2;
        const npY = t < 10 ? STACK.h * (1 - s1) : -STACK.h * s2;
        const npO = t < 10 ? s1 : 1 - s2;
        const pager = Math.max(fade(t, 3, 4.6), fade(t, 14.4, 15.8));
        const onCal = t < 3.45 || t > 14.85;
        // Hover Terminal: zoom and preview.
        const z = seg(t, 10.5, 11.5) * (1 - seg(t, 14, 14.8));
        const scale = lerp(1, 1.25, z);
        const pv = seg(t, 11.6, 12.2) * (1 - seg(t, 14, 14.4));
        const termCx = APPS_X + STEP + TILE / 2;
        // Cursor: to the Building circle, click, then to Terminal.
        const buildingCircle = WRITING.building.x + D / 2;
        const toMode = seg(t, 6.5, 7.5);
        const toTerm = seg(t, 10.5, 11.5);
        const cx = lerp(lerp(1040, buildingCircle, toMode), termCx, toTerm);
        const cy = lerp(lerp(600, CY + 4, toMode), CY + 6, toTerm);
        const press = seg(t, 7.5, 7.6) * (1 - seg(t, 7.6, 7.8));
        const cursorO = clamp((t - 6.2) / 0.4) * (1 - seg(t, 14.2, 14.8));

        const captions: [string, number][] = [
          ["A dock with your day in it", Math.max(fade(t, -0.3, 2.8), fade(t, 15.7, 16.3))],
          ["Widgets live in the bar", fade(t, 3.1, 6.3)],
          ["Building mode: editor, terminal, GitHub", fade(t, 7.8, 10.3)],
          ["Hover for window previews", fade(t, 11, 13.9)],
          ["Switches when you change tasks", fade(t, 14.4, 15.6)],
        ];

        return (
          <Frame label="BetterDock demo: a dock with calendar and music widgets switches from Writing to Building mode, swapping its apps, and shows window previews on hover">
            <g transform={`translate(${termCx} 900) scale(${scale}) translate(${-termCx} -900)`}>
              <DocWindow o={clamp(1 - 2 * m)} typed={clamp((t - 0.2) / 6.8) * (1 - seg(t, 9, 9.5))} />
              <EditorWindow o={clamp(2 * m - 1)} />

              <rect x={DOCK.x} y={DOCK.y} width={DOCK.w} height={DOCK.h} rx={30} fill={C.surface} stroke={C.lineStrong} strokeWidth={2} />
              <circle cx={STRIP_X - GAP - D / 2} cy={CY} r={D / 2} fill={C.elevated} stroke={C.line} strokeWidth={2} />
              <Glyph name="sparkles" x={STRIP_X - GAP - D / 2} y={CY} s={1.05} />
              {/* The mode becoming active draws on top of the one it passes. */}
              {(t < 12 ? MODES : [...MODES].reverse()).map((mode) => (
                <ModeItem
                  key={mode.id}
                  mode={mode}
                  x={lerp(WRITING[mode.id].x, BUILDING[mode.id].x, m)}
                  w={lerp(WRITING[mode.id].w, BUILDING[mode.id].w, m)}
                  a={mode.id === "writing" ? 1 - m : mode.id === "building" ? m : 0}
                />
              ))}
              <line x1={698} y1={CY - 34} x2={698} y2={CY + 34} stroke={C.lineStrong} strokeWidth={2} />

              <AppIcon app="safari" x={APPS_X} y={CY - TILE / 2 - 4} />
              <circle cx={APPS_X + TILE / 2} cy={DOCK.y + DOCK.h - 9} r={3.5} fill={C.text} />
              {WRITING_APPS.map((app, i) => (
                <g key={app} opacity={1 - out} transform={`translate(0 ${30 * out})`}>
                  <AppIcon app={app} x={APPS_X + STEP * (i + 1)} y={CY - TILE / 2 - 4} />
                  {app === "pages" && <circle cx={APPS_X + STEP * (i + 1) + TILE / 2} cy={DOCK.y + DOCK.h - 9} r={3.5} fill={C.text} />}
                </g>
              ))}
              {BUILDING_APPS.map((app, i) => (
                <g key={app} opacity={inn} transform={`translate(0 ${30 * (1 - inn)})`}>
                  <AppIcon app={app} x={APPS_X + STEP * (i + 1)} y={CY - TILE / 2 - 4} />
                  {i < 2 && <circle cx={APPS_X + STEP * (i + 1) + TILE / 2} cy={DOCK.y + DOCK.h - 9} r={3.5} fill={C.text} />}
                </g>
              ))}
              <line x1={1204} y1={CY - 34} x2={1204} y2={CY + 34} stroke={C.lineStrong} strokeWidth={2} />

              <clipPath id="bd-stack">
                <rect x={STACK.x} y={STACK.y} width={STACK.w} height={STACK.h} rx={18} />
              </clipPath>
              <rect x={STACK.x} y={STACK.y} width={STACK.w} height={STACK.h} rx={18} fill={C.elevated} stroke={C.line} strokeWidth={2} />
              <g clipPath="url(#bd-stack)">
                <CalendarWidget dy={calY} o={calO} />
                <NowPlayingWidget dy={npY} o={npO} t={t} />
              </g>
              <g opacity={pager}>
                <rect x={STACK.x + STACK.w + 8} y={onCal ? CY - 18 : CY - 18} width={4} height={onCal ? 22 : 10} rx={2} fill={C.text} opacity={onCal ? 0.9 : 0.3} />
                <rect x={STACK.x + STACK.w + 8} y={onCal ? CY + 9 : CY - 3} width={4} height={onCal ? 10 : 22} rx={2} fill={C.text} opacity={onCal ? 0.3 : 0.9} />
              </g>

              <PreviewCard o={pv} cx={termCx} />
              {cursorO > 0 && <Cursor x={cx} y={cy} press={press} o={cursorO} />}
            </g>
            {captions.map(([text, o]) => <Caption key={text} text={text} o={o} />)}
          </Frame>
        );
      }}
    </DemoStage>
  );
}
