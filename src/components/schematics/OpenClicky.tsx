import { Bar, C, Frame, Label, Panel } from "./primitives";

export function OpenClickySchematic() {
  return (
    <Frame label="OpenClicky schematic: an assistant cursor pointing at a control with an on-screen plan">
      {/* app being helped */}
      <Panel x={110} y={90} w={980} h={820} fill={C.surface} />
      <rect x={110} y={90} width={980} height={70} rx={16} fill={C.elevated} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={150 + i * 30} cy={125} r={9} fill={C.lineStrong} />
      ))}
      <Label x={600} y={136} size={26} fill={C.muted} anchor="middle">
        Export Settings
      </Label>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <Bar x={170} y={220 + i * 110} w={180} fill={C.text2} o={0.7} />
          <Panel x={420} y={200 + i * 110} w={600} h={56} r={10} fill={C.inset} stroke={C.line} />
          <Bar x={444} y={221 + i * 110} w={200 + ((i * 70) % 160)} />
        </g>
      ))}
      <Panel x={780} y={720} w={240} h={70} r={35} fill={C.elevated} />
      <Label x={900} y={765} size={28} fill={C.text} anchor="middle">
        Export…
      </Label>

      {/* annotation ring + guide path */}
      <rect x={760} y={700} width={280} height={110} rx={50} fill="none" stroke={C.amber} strokeWidth="4" strokeDasharray="12 10" />
      <path d="M1290 420 C 1180 520, 1120 600, 1010 690" fill="none" stroke={C.amber} strokeWidth="3" opacity="0.7" />
      {/* the cursor */}
      <path d="M1000 705 l0 62 l16 -16 l12 28 l12 -6 l-12 -27 l22 0 z" fill={C.cream} stroke={C.void} strokeWidth="3" />

      {/* plan panel */}
      <Panel x={1150} y={150} w={360} h={300} fill={C.elevated} stroke={C.lineStrong} />
      <Label x={1180} y={200} size={22} fill={C.doppler} mono>
        PLAN · 3 STEPS
      </Label>
      {["Open Export Settings", "Set format to PNG", "Click Export…"].map((s, i) => (
        <g key={s}>
          <circle cx={1194} cy={252 + i * 62} r={13} fill={i < 2 ? C.bio : "none"} stroke={i < 2 ? C.bio : C.amber} strokeWidth="3" />
          <Label x={1222} y={262 + i * 62} size={26} fill={i < 2 ? C.text2 : C.text}>
            {s}
          </Label>
        </g>
      ))}
      <Label x={1180} y={428} size={22} fill={C.muted} mono>
        ESC TO CANCEL · NO FRAMES SAVED
      </Label>
    </Frame>
  );
}
