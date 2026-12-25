import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";
import { GITHUB_URL, LINKEDIN_URL, RESUME_AVAILABLE, RESUME_URL, HERO_LINE, FULL_NAME } from "@/data/profile";
import MandelbrotBackdrop from "./MandelbrotBackdrop";
import { ReplayIntroButton, SkipIntro } from "./IntroController";
import { GitHubMark, LinkedInMark } from "./icons";
import { DisabledPill, PillLink } from "./PillLink";

const delay = (ms: number) => ({ "--reveal-delay": `${ms}ms` }) as CSSProperties;

export default function Hero() {
  return (
    <section id="top" aria-label="Introduction" className="relative isolate h-svh min-h-[620px] overflow-hidden">
      <MandelbrotBackdrop />
      <div data-veil className="hero-veil pointer-events-none absolute inset-0" aria-hidden="true" />
      <SkipIntro />

      <div className="relative z-10 mx-auto flex h-full max-w-landing flex-col justify-end px-5 pb-14 sm:px-8 sm:pb-20 lg:pb-24">
        <div className="max-w-[660px]">
          <p data-intro-reveal style={delay(0)} className="text-[15px] text-text-secondary">
            {HERO_LINE.map((part, i) => (
              <span key={part}>
                {i > 0 ? (
                  <span aria-hidden className="mx-2 text-text-muted">
                    ·
                  </span>
                ) : null}
                {part}
              </span>
            ))}
          </p>

          <h1
            data-intro-reveal
            style={delay(90)}
            className="mt-4 text-[clamp(46px,8.4vw,92px)] leading-[0.98] text-text-primary"
          >
            {FULL_NAME}
          </h1>

          <p
            data-intro-reveal
            style={delay(180)}
            className="mt-6 max-w-[600px] text-[17px] leading-[1.65] text-text-secondary sm:text-[18px]"
          >
            I&apos;m fascinated by how biology works and how computation can make sense of it, especially in{" "}
            <span className="font-medium text-text-primary">neuropharmacology and machine learning</span>. I want to
            build companies that turn that into faster, better drugs for the brain. For now, I build native macOS apps
            for fun, and every one is open source.
          </p>

          <div data-intro-reveal style={delay(270)} className="mt-9 flex flex-wrap items-center gap-3">
            <PillLink href={GITHUB_URL} external variant="primary" size="lg" ariaLabel="GitHub profile (opens in a new tab)">
              <GitHubMark />
              GitHub
            </PillLink>
            <PillLink href={LINKEDIN_URL} external size="lg" ariaLabel="LinkedIn profile (opens in a new tab)">
              <LinkedInMark />
              LinkedIn
            </PillLink>
            {RESUME_AVAILABLE ? (
              <PillLink href={RESUME_URL} external size="lg" ariaLabel="Resume PDF (opens in a new tab)">
                <FileText aria-hidden strokeWidth={1.75} />
                Resume
              </PillLink>
            ) : (
              <DisabledPill size="lg" label="Resume coming soon">
                <FileText aria-hidden strokeWidth={1.75} />
                Resume
              </DisabledPill>
            )}
          </div>

          <div data-intro-reveal style={delay(360)} className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              href="/apps"
              className="group inline-flex items-center gap-1.5 rounded-sm text-[15px] text-text-secondary underline decoration-border-strong underline-offset-4 transition-colors hover:text-text-primary hover:decoration-text-primary"
            >
              See the apps
              <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <ReplayIntroButton />
          </div>
        </div>
      </div>
    </section>
  );
}
