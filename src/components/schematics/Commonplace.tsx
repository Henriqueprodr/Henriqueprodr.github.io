import { Bar, C, Frame, Label, Panel } from "./primitives";

const SESSIONS = ["CRISPR off-target", "Dopamine kinetics", "SwiftUI layout", "Thesis reading"];
const CARDS = [
  { tag: "#crispr", tone: C.doppler },
  { tag: "#paper", tone: C.ice },
  { tag: "#method", tone: C.amber },
  { tag: "#crispr", tone: C.doppler },
  { tag: "#dataset", tone: C.ice },
  { tag: "#paper", tone: C.ice },
];

export function CommonplaceSchematic() {
  return (
    <Frame label="Commonplace schematic: saved tab sessions, tagged links and instant search">
      <Panel x={0} y={0} w={380} h={1000} r={0} fill={C.surface} stroke={C.line} />
      <Label x={40} y={80} size={24} fill={C.muted} mono>
        SESSIONS
      </Label>
      {SESSIONS.map((s, i) => (
        <g key={s}>
          {i === 0 ? <rect x={20} y={110} width={340} height={60} rx={10} fill={C.elevated} /> : null}
          <Label x={44} y={150 + i * 72} size={27} fill={i === 0 ? C.text : C.text2}>
            {s}
          </Label>
          <Label x={340} y={150 + i * 72} size={22} fill={C.muted} mono anchor="end">
            {[23, 11, 8, 17][i]}
          </Label>
        </g>
      ))}

      <Panel x={440} y={60} w={1100} h={84} r={42} fill={C.elevated} />
      <circle cx={494} cy={102} r={14} fill="none" stroke={C.muted} strokeWidth="4" />
      <Label x={530} y={113} size={30} fill={C.text}>
        guide rna
      </Label>
      <rect x={658} y={84} width={3} height={36} fill={C.amber} />
      <Label x={1500} y={112} size={24} fill={C.muted} mono anchor="end">
        23 RESULTS · 4 MS
      </Label>

      {CARDS.map((c, i) => {
        const x = 440 + (i % 3) * 372;
        const y = 200 + Math.floor(i / 3) * 360;
        return (
          <g key={i}>
            <Panel x={x} y={y} w={348} h={320} r={14} />
            <rect x={x + 20} y={y + 20} width={308} height={130} rx={8} fill={C.elevated} />
            <Bar x={x + 24} y={y + 180} w={260} fill={C.text2} o={0.8} />
            <Bar x={x + 24} y={y + 212} w={200} />
            <rect x={x + 24} y={y + 254} width={124} height={40} rx={20} fill="none" stroke={c.tone} strokeWidth="2" />
            <Label x={x + 86} y={y + 282} size={22} fill={c.tone} mono anchor="middle">
              {c.tag}
            </Label>
          </g>
        );
      })}
    </Frame>
  );
}
