import { Bar, C, Frame, Label, Panel } from "./primitives";

const STEPS = [
  { eq: "f(x) = x² · sin x", ok: true },
  { eq: "f′(x) = 2x · sin x + x² · cos x", ok: true },
  { eq: "f′(π) = 2π · 0 + π² · (−1)", ok: true },
  { eq: "f′(π) = π²", ok: false },
];

export function OpenDeriveSchematic() {
  return (
    <Frame label="OpenDerive schematic: a derivation checked line by line with one flagged step and a hint">
      <Panel x={0} y={0} w={300} h={1000} r={0} fill={C.surface} stroke={C.line} />
      <Label x={40} y={80} size={24} fill={C.muted} mono>
        NOTEBOOKS
      </Label>
      {["Calculus II", "Kinematics", "Linear maps", "Thermo"].map((n, i) => (
        <g key={n}>
          {i === 0 ? <rect x={20} y={112 + i * 64} width={260} height={52} rx={10} fill={C.elevated} /> : null}
          <Label x={40} y={146 + i * 64} size={26} fill={i === 0 ? C.text : C.text2}>
            {n}
          </Label>
        </g>
      ))}

      <Label x={380} y={110} size={40} fill={C.text} weight={600}>
        Derivative at x = π
      </Label>
      {STEPS.map((s, i) => {
        const y = 200 + i * 110;
        return (
          <g key={i}>
            <Label x={380} y={y + 16} size={22} fill={C.muted} mono>
              {String(i + 1).padStart(2, "0")}
            </Label>
            <Label x={440} y={y + 18} size={38} fill={s.ok ? C.text : C.amber} mono weight={400}>
              {s.eq}
            </Label>
            {s.ok ? (
              <path d={`M1460 ${y} l14 14 l26 -28`} fill="none" stroke={C.bio} strokeWidth="5" strokeLinecap="round" />
            ) : (
              <g>
                <circle cx={1478} cy={y + 4} r={20} fill="none" stroke={C.disk} strokeWidth="4" />
                <Label x={1478} y={y + 15} size={30} fill={C.disk} anchor="middle" weight={600}>
                  !
                </Label>
              </g>
            )}
            {!s.ok ? <line x1={440} y1={y + 40} x2={760} y2={y + 40} stroke={C.disk} strokeWidth="3" strokeDasharray="4 8" /> : null}
          </g>
        );
      })}

      <Panel x={440} y={600} w={760} h={120} r={14} fill={C.elevated} stroke={C.amber} />
      <Label x={472} y={648} size={24} fill={C.amber} mono>
        HINT · STEP 04
      </Label>
      <Label x={472} y={692} size={30} fill={C.text2}>
        Check the sign of cos π before simplifying.
      </Label>

      <Panel x={380} y={770} w={1140} h={170} r={14} fill={C.surface} />
      <Label x={412} y={818} size={22} fill={C.doppler} mono>
        PYTHON
      </Label>
      <Label x={412} y={866} size={30} fill={C.text2} mono weight={400}>
        {"sp.diff(x**2*sp.sin(x), x).subs(x, sp.pi)"}
      </Label>
      <Bar x={412} y={892} w={240} fill={C.ice} o={0.6} />
    </Frame>
  );
}
