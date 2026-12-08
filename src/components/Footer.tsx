import { EMAIL, FULL_NAME, GITHUB_URL, HAS_EMAIL, LINKEDIN_URL, RESUME_AVAILABLE, RESUME_URL } from "@/data/profile";
import { getBuildYear } from "@/lib/github";

const link =
  "rounded-sm text-[14px] text-text-secondary underline decoration-border-strong decoration-dotted underline-offset-4 transition-colors hover:text-accent-amber hover:decoration-accent-amber";

export default async function Footer() {
  const year = await getBuildYear();
  return (
    <footer className="border-t border-border-subtle">
      <div className="mx-auto flex max-w-landing flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <nav aria-label="Profiles" className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <a className={link} href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
          <a className={link} href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          {RESUME_AVAILABLE ? (
            <a className={link} href={RESUME_URL} target="_blank" rel="noopener noreferrer">
              Resume
            </a>
          ) : (
            <span aria-disabled="true" title="Resume coming soon" className="cursor-not-allowed text-[14px] text-text-muted opacity-60">
              Resume
            </span>
          )}
          {HAS_EMAIL ? (
            <a className={link} href={`mailto:${EMAIL}`}>
              Email
            </a>
          ) : null}
        </nav>
        <p className="text-[14px] text-text-muted">
          © {year} {FULL_NAME}
        </p>
      </div>
    </footer>
  );
}
