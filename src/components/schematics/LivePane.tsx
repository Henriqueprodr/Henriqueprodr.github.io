import { C, Frame, Label, Panel } from "./primitives";

function Display({ x, w, id }: { x: number; w: number; id: string }) {
  return (
    <g>
      <rect x={x} y={120} width={w} height={460} rx={14} fill={`url(#${id})`} stroke={C.lineStrong} strokeWidth="2" />
      {[0, 1, 2, 3, 4].map((i) => (
        <path
          key={i}
          d={`M${x} ${300 + i * 50} C ${x + w * 0.3} ${240 + i * 60}, ${x + w * 0.7} ${380 - i * 30}, ${x + w} ${290 + i * 45}`}
          fill="none"
          stroke={i % 2 ? C.ice : C.amber}
          strokeWidth="2"
          opacity={0.18 + i * 0.05}
        />
      ))}
    </g>
  );
}

export function LivePaneSchematic() {
  return (
    <Frame label="LivePane schematic: an animated wallpaper synced across two displays with pause controls">
      <defs>
        <radialGradient id="lp-a" cx="80%" cy="30%" r="90%">
          <stop offset="0%" stopColor="var(--color-accent-amber)" stopOpacity="0.55" />
          <stop offset="35%" stopColor="var(--color-accent-disk)" stopOpacity="0.25" />
          <stop offset="100%" stopColor="var(--color-void)" stopOpacity="1" />
        </radialGradient>
        <radialGradient id="lp-b" cx="10%" cy="40%" r="90%">
          <stop offset="0%" stopColor="var(--color-accent-disk)" stopOpacity="0.3" />
          <stop offset="45%" stopColor="var(--color-accent-doppler)" stopOpacity="0.18" />
          <stop offset="100%" stopColor="var(--color-void)" stopOpacity="1" />
        </radialGradient>
      </defs>

      <Display x={90} w={760} id="lp-a" />
      <Display x={880} w={630} id="lp-b" />
      <rect x={430} y={580} width={80} height={60} fill={C.elevated} />
      <rect x={360} y={640} width={220} height={14} rx={7} fill={C.elevated} />
      <rect x={1155} y={580} width={80} height={60} fill={C.elevated} />
      <rect x={1085} y={640} width={220} height={14} rx={7} fill={C.elevated} />
      <Label x={826} y={164} size={22} fill={C.text2} mono anchor="end">
        DISPLAY 1 · 60 FPS
      </Label>
      <Label x={1486} y={164} size={22} fill={C.text2} mono anchor="end">
        DISPLAY 2 · SYNCED
      </Label>

      <Panel x={360} y={700} w={880} h={240} fill={C.surface} />
      <Label x={400} y={756} size={22} fill={C.muted} mono>
        SCENE · ACCRETION LOOP (SHADER)
      </Label>
      {[
        { t: "Pause on battery", on: true },
        { t: "Pause under full-screen apps", on: true },
        { t: "Use as screensaver", on: false },
      ].map((row, i) => (
        <g key={row.t}>
          <Label x={400} y={818 + i * 46} size={27} fill={C.text}>
            {row.t}
          </Label>
          <rect x={1130} y={796 + i * 46} width={68} height={32} rx={16} fill={row.on ? C.amber : C.elevated} stroke={C.lineStrong} strokeWidth="2" />
          <circle cx={row.on ? 1182 : 1146} cy={812 + i * 46} r={12} fill={row.on ? C.void : C.text2} />
        </g>
      ))}
    </Frame>
  );
}
