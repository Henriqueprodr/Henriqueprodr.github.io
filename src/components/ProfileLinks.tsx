import { FileText } from "lucide-react";
import { GITHUB_URL, LINKEDIN_URL, RESUME_AVAILABLE, RESUME_URL } from "@/data/profile";
import { GitHubMark, LinkedInMark } from "./icons";
import { DisabledPill, PillLink } from "./PillLink";

/**
 * GitHub, LinkedIn and Resume buttons. `compact` renders GitHub and LinkedIn
 * as icon-only squares (used in the nav bar).
 */
export function ProfileLinks({
  size = "md",
  compact = false,
  className = "",
}: {
  size?: "sm" | "md" | "lg";
  compact?: boolean;
  className?: string;
}) {
  const iconSize = compact ? "icon" : size;
  return (
    <div className={`flex flex-wrap items-center ${compact ? "gap-2" : "gap-2.5"} ${className}`}>
      <PillLink href={GITHUB_URL} external size={iconSize} ariaLabel="GitHub profile (opens in a new tab)" title={compact ? "GitHub" : undefined}>
        <GitHubMark />
        {compact ? null : "GitHub"}
      </PillLink>
      <PillLink href={LINKEDIN_URL} external size={iconSize} ariaLabel="LinkedIn profile (opens in a new tab)" title={compact ? "LinkedIn" : undefined}>
        <LinkedInMark />
        {compact ? null : "LinkedIn"}
      </PillLink>
      {RESUME_AVAILABLE ? (
        <PillLink href={RESUME_URL} external size={size} ariaLabel="Resume PDF (opens in a new tab)">
          <FileText aria-hidden strokeWidth={1.75} />
          Resume
        </PillLink>
      ) : (
        <DisabledPill size={size} label="Resume coming soon">
          <FileText aria-hidden strokeWidth={1.75} />
          Resume
        </DisabledPill>
      )}
    </div>
  );
}
