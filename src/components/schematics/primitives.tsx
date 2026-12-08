import type { ReactNode } from "react";

// Shared SVG vocabulary for the schematic previews (viewBox 1600×1000).
// Colours come from the @theme tokens only.

export const C = {
  void: "var(--color-void)",
  inset: "var(--color-inset)",
  surface: "var(--color-surface)",
  elevated: "var(--color-elevated)",
  line: "var(--color-border-subtle)",
  lineStrong: "var(--color-border-strong)",
  text: "var(--color-text-primary)",
  text2: "var(--color-text-secondary)",
  muted: "var(--color-text-muted)",
  disk: "var(--color-accent-disk)",
  amber: "var(--color-accent-amber)",
  cream: "var(--color-accent-cream)",
  doppler: "var(--color-accent-doppler)",
  ice: "var(--color-accent-ice)",
  bio: "var(--color-accent-bio)",
};

export function Frame({ children, label }: { children: ReactNode; label: string }) {
  return (
    <svg
      viewBox="0 0 1600 1000"
      className="absolute inset-0 size-full"
      role="img"
      aria-label={label}
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="1600" height="1000" fill={C.inset} />
      <defs>
        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" fill="none" stroke={C.line} strokeWidth="1" opacity="0.5" />
        </pattern>
      </defs>
      <rect width="1600" height="1000" fill="url(#grid)" />
      {children}
    </svg>
  );
}

export function Panel({
  x,
  y,
  w,
  h,
  r = 16,
  fill = C.surface,
  stroke = C.lineStrong,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  r?: number;
  fill?: string;
  stroke?: string;
}) {
  return <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={stroke} strokeWidth="2" />;
}

/** A placeholder line of text. */
export function Bar({ x, y, w, h = 14, fill = C.muted, o = 0.5 }: { x: number; y: number; w: number; h?: number; fill?: string; o?: number }) {
  return <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={fill} opacity={o} />;
}

export function Label({
  x,
  y,
  children,
  size = 30,
  fill = C.text,
  mono = false,
  weight = 500,
  anchor = "start",
}: {
  x: number;
  y: number;
  children: ReactNode;
  size?: number;
  fill?: string;
  mono?: boolean;
  weight?: number;
  anchor?: "start" | "middle" | "end";
}) {
  return (
    <text
      x={x}
      y={y}
      fill={fill}
      fontSize={size}
      fontWeight={weight}
      textAnchor={anchor}
      style={{ fontFamily: mono ? "var(--font-mono)" : "var(--font-sans)", fontVariantNumeric: "tabular-nums" }}
    >
      {children}
    </text>
  );
}
