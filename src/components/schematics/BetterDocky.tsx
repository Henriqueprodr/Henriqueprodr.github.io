import { Bar, C, Frame, Label, Panel } from "./primitives";

const ICONS = [C.doppler, C.amber, C.ice, C.disk, C.cream, C.doppler, C.bio];

export function BetterDockySchematic() {
  return (
    <Frame label="BetterDocky schematic: a dock with live widgets, a window preview and a launcher">
      {/* launcher */}
      <Panel x={480} y={110} w={640} h={86} r={43} fill={C.elevated} />
      <circle cx={532} cy={153} r={14} fill="none" stroke={C.muted} strokeWidth="4" />
      <line x1={542} y1={163} x2={554} y2={175} stroke={C.muted} strokeWidth="4" strokeLinecap="round" />
      <Label x={580} y={164} size={30} fill={C.text2}>
        Search apps, files, folders
      </Label>
      <Label x={1080} y={164} size={26} fill={C.muted} mono anchor="end">
        ⌘ Space
      </Label>

      {/* window preview popover */}
      <Panel x={830} y={380} w={420} h={300} fill={C.surface} />
      <Panel x={852} y={402} w={376} h={210} r={10} fill={C.elevated} stroke={C.line} />
      <Bar x={876} y={430} w={160} fill={C.text2} />
      <Bar x={876} y={462} w={300} />
      <Bar x={876} y={490} w={260} />
      <Bar x={876} y={518} w={280} />
      <Label x={852} y={652} size={26} fill={C.text2}>
        Notes — 2 windows
      </Label>

      {/* dock */}
      <Panel x={170} y={740} w={1260} h={180} r={40} fill={C.surface} />
      {/* calendar widget */}
      <Panel x={200} y={768} w={150} h={124} r={22} fill={C.elevated} stroke={C.line} />
      <Label x={275} y={806} size={22} fill={C.disk} mono anchor="middle">
        TUE
      </Label>
      <Label x={275} y={868} size={56} fill={C.text} anchor="middle" weight={600}>
        14
      </Label>
      {/* weather widget */}
      <Panel x={366} y={768} w={150} h={124} r={22} fill={C.elevated} stroke={C.line} />
      <circle cx={410} cy={814} r={20} fill={C.amber} opacity="0.9" />
      <Label x={490} y={872} size={40} fill={C.text} anchor="end" weight={600}>
        11°
      </Label>
      {/* now playing */}
      <Panel x={532} y={768} w={260} h={124} r={22} fill={C.elevated} stroke={C.line} />
      <rect x={552} y={790} width={78} height={78} rx={12} fill={C.doppler} opacity="0.55" />
      <Bar x={646} y={800} w={120} fill={C.text2} />
      <Bar x={646} y={830} w={90} />
      <rect x={646} y={858} width={124} height={6} rx={3} fill={C.lineStrong} />
      <rect x={646} y={858} width={70} height={6} rx={3} fill={C.amber} />

      <line x1={812} y1={780} x2={812} y2={880} stroke={C.lineStrong} strokeWidth="2" />
      {ICONS.map((fill, i) => (
        <g key={i}>
          <rect x={836 + i * 82} y={786} width={66} height={66} rx={16} fill={C.elevated} stroke={C.lineStrong} strokeWidth="2" />
          <rect x={856 + i * 82} y={806} width={26} height={26} rx={7} fill={fill} opacity="0.85" />
          {i === 1 || i === 3 ? <circle cx={869 + i * 82} cy={872} r={4} fill={C.text2} /> : null}
        </g>
      ))}
      {/* stack indicator */}
      <path d="M1040 680 L1040 724" stroke={C.amber} strokeWidth="2" strokeDasharray="6 6" />
      <circle cx={1040} cy={728} r={5} fill={C.amber} />
    </Frame>
  );
}
