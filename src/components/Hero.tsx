import type { CSSProperties } from "react";
import { ArrowDown, FileText } from "lucide-react";
import { GITHUB_URL, LINKEDIN_URL, RESUME_URL, STATUS_LINE, FULL_NAME } from "@/data/profile";
import BlackHoleCanvas from "./BlackHoleCanvas";
import { ReplayIntroButton, SkipIntro } from "./IntroController";
import { GitHubMark, LinkedInMark } from "./icons";
import { PillLink } from "./PillLink";

const delay = (ms: number) => ({ "--reveal-delay": `${ms}ms` }) as CSSProperties;

export default function Hero() {
  return (
    <section id="top" aria-label="Introduction" className="relative isolate h-svh min-h-[620px] overflow-hidden">
      <BlackHoleCanvas />
      <div data-veil className="bh-veil pointer-events-none absolute inset-0" aria-hidden="true" />
      <SkipIntro />

      <div className="relative z-10 mx-auto flex h-full max-w-landing flex-col justify-end px-5 pb-14 sm:px-8 sm:pb-20 lg:pb-24">
        <div className="max-w-[660px]">
          <p
            data-intro-reveal
            style={delay(0)}
            className="inline-flex max-w-full items-center gap-2.5 rounded-control border border-border-subtle bg-surface/70 py-1.5 pr-3.5 pl-3 font-mono text-[13px] leading-snug text-text-secondary specular"
          >
            <span className="relative flex size-1.5 shrink-0" aria-hidden="true">
              <span className="absolute inset-0 animate-ping rounded-full bg-accent-bio opacity-60 motion-reduce:animate-none" />
              <span className="relative size-1.5 rounded-full bg-accent-bio" />
            </span>
            <span className="min-w-0">{STATUS_LINE}</span>
          </p>

          <h1
            data-intro-reveal
            style={delay(90)}
            className="mt-6 text-[clamp(46px,8.4vw,92px)] leading-[0.98] text-text-primary"
          >
            {FULL_NAME}
          </h1>

          <p
            data-intro-reveal
            style={delay(180)}
            className="mt-6 max-w-[580px] text-[17px] leading-[1.65] text-text-secondary sm:text-[18px]"
          >
            Building native macOS tools and computational systems at the intersection of{" "}
            <span className="font-medium text-text-primary">
              computer science, biology, neuropharmacology, and machine learning
            </span>
            .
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
            <PillLink href={RESUME_URL} external size="lg" ariaLabel="Resume PDF (opens in a new tab)">
              <FileText aria-hidden strokeWidth={1.75} />
              Resume
            </PillLink>
          </div>

          <div data-intro-reveal style={delay(360)} className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <a
              href="#apps"
              className="group inline-flex items-center gap-1.5 rounded-sm text-[15px] text-text-secondary underline decoration-border-strong decoration-dotted underline-offset-4 transition-colors hover:text-accent-amber hover:decoration-accent-amber"
            >
              Explore Open-Source Apps
              <ArrowDown aria-hidden className="size-4 transition-transform group-hover:translate-y-0.5" />
            </a>
            <ReplayIntroButton />
          </div>
        </div>
      </div>
    </section>
  );
}
