import type { ReactNode } from "react";

type Variant = "primary" | "secondary";
type Size = "icon" | "sm" | "md" | "lg";

const base =
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-control font-medium whitespace-nowrap transition-[background-color,border-color,color,box-shadow,translate] duration-200 select-none";

const variants: Record<Variant, string> = {
  primary: "bg-text-primary text-void hover:bg-accent-amber hover:shadow-emission",
  secondary:
    "border border-border-strong bg-surface text-text-primary specular hover:border-accent-amber/60 hover:bg-elevated",
};

const sizes: Record<Size, string> = {
  icon: "size-9 [&_svg]:size-4",
  sm: "h-9 px-3.5 text-[14px] [&_svg]:size-4",
  md: "h-11 px-5 text-[15px] [&_svg]:size-[18px]",
  lg: "h-12 px-6 text-[16px] [&_svg]:size-5",
};

export function pillClass(variant: Variant = "secondary", size: Size = "md", extra = "") {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`.trim();
}

interface PillLinkProps {
  href: string;
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  external?: boolean;
  className?: string;
  ariaLabel?: string;
  title?: string;
  download?: boolean;
}

export function PillLink({
  href,
  children,
  variant = "secondary",
  size = "md",
  external = false,
  className = "",
  ariaLabel,
  title,
  download,
}: PillLinkProps) {
  return (
    <a
      href={href}
      className={pillClass(variant, size, className)}
      aria-label={ariaLabel}
      title={title}
      download={download}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </a>
  );
}

/** A greyed-out, non-interactive pill for links that aren't ready yet. */
export function DisabledPill({
  children,
  size = "md",
  label,
}: {
  children: ReactNode;
  size?: Size;
  label: string;
}) {
  return (
    <span
      role="link"
      aria-disabled="true"
      aria-label={label}
      title={label}
      className={`${base} ${sizes[size]} cursor-not-allowed border border-border-subtle bg-surface text-text-muted opacity-60`}
    >
      {children}
    </span>
  );
}
