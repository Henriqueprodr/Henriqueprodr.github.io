import { Bar, C, Frame, Label, Panel } from "./primitives";

export function NudgeSchematic() {
  return (
    <Frame label="Nudge schematic: a top-center meeting banner and a corner tasks panel">
      {/* menu bar */}
      <rect x={0} y={0} width={1600} height={46} fill={C.surface} />
      <Bar x={40} y={16} w={60} fill={C.text2} />
      <Bar x={130} y={16} w={80} />
      <Bar x={240} y={16} w={60} />
      <circle cx={1410} cy={23} r={9} fill={C.amber} />
      <Bar x={1440} y={16} w={120} />

      {/* faint desktop windows */}
      <Panel x={120} y={260} w={760} h={560} fill={C.surface} stroke={C.line} />
      <Bar x={160} y={320} w={300} fill={C.text2} o={0.4} />
      <Bar x={160} y={360} w={560} o={0.3} />
      <Bar x={160} y={392} w={500} o={0.3} />
      <Bar x={160} y={424} w={540} o={0.3} />

      {/* top-center banner */}
      <Panel x={460} y={86} w={680} h={120} r={60} fill={C.elevated} stroke={C.amber} />
      <circle cx={530} cy={146} r={24} fill="none" stroke={C.amber} strokeWidth="4" />
      <line x1={530} y1={146} x2={530} y2={132} stroke={C.amber} strokeWidth="4" strokeLinecap="round" />
      <line x1={530} y1={146} x2={541} y2={152} stroke={C.amber} strokeWidth="4" strokeLinecap="round" />
      <Label x={580} y={138} size={30} fill={C.text} weight={600}>
        Lab meeting — in 5 min
      </Label>
      <Label x={580} y={178} size={24} fill={C.text2}>
        Room 0G.012 · Google Calendar
      </Label>
      <Panel x={980} y={120} w={130} h={52} r={26} fill={C.text} stroke={C.text} />
      <Label x={1045} y={155} size={24} fill={C.void} anchor="middle" weight={600}>
        Join
      </Label>

      {/* tasks corner panel */}
      <Panel x={1080} y={560} w={460} h={380} fill={C.surface} />
      <Label x={1110} y={612} size={22} fill={C.muted} mono>
        GOOGLE TASKS · TODAY
      </Label>
      {[
        { t: "Problem set 6", due: "OVERDUE", tone: C.disk },
        { t: "Email lab supervisor", due: "14:00", tone: C.muted },
        { t: "Read Ch. 9 pharmacology", due: "18:00", tone: C.muted },
        { t: "Push LivePane build", due: "DONE", tone: C.bio },
      ].map((row, i) => (
        <g key={row.t}>
          <rect x={1110} y={642 + i * 70} width={28} height={28} rx={8} fill={row.due === "DONE" ? C.bio : "none"} stroke={row.tone} strokeWidth="3" />
          <Label x={1156} y={666 + i * 70} size={26} fill={row.due === "DONE" ? C.muted : C.text}>
            {row.t}
          </Label>
          <Label x={1510} y={666 + i * 70} size={20} fill={row.tone} mono anchor="end">
            {row.due}
          </Label>
        </g>
      ))}
    </Frame>
  );
}
