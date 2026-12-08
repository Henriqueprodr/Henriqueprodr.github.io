import { FileText } from "lucide-react";
import { GITHUB_URL, LINKEDIN_URL, RESUME_URL } from "@/data/profile";
import { GitHubMark, LinkedInMark } from "./icons";
import { PillLink } from "./PillLink";

/** The three profile pills: GitHub, LinkedIn, Resume. */
export function ProfileLinks({ size = "md", className = "" }: { size?: "sm" | "md" | "lg"; className?: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-2.5 ${className}`}>
      <PillLink href={GITHUB_URL} external size={size} ariaLabel="GitHub profile (opens in a new tab)">
        <GitHubMark />
        GitHub
      </PillLink>
      <PillLink href={LINKEDIN_URL} external size={size} ariaLabel="LinkedIn profile (opens in a new tab)">
        <LinkedInMark />
        LinkedIn
      </PillLink>
      <PillLink href={RESUME_URL} external size={size} ariaLabel="Resume PDF (opens in a new tab)">
        <FileText aria-hidden strokeWidth={1.75} />
        Resume
      </PillLink>
    </div>
  );
}
