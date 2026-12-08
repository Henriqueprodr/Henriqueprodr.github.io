import { SectionHeader } from "./SectionHeader";

const TRAJECTORY = [
  {
    when: "FALL 2026",
    where: "Belfast, Northern Ireland",
    what: "NUin program abroad at Queen's University Belfast.",
    current: true,
  },
  {
    when: "SPRING 2027 →",
    where: "Boston, Massachusetts",
    what: "Northeastern University's Boston campus, onward.",
    current: false,
  },
  {
    when: "CLASS OF 2030",
    where: "Northeastern University",
    what: "B.S. Computer Science & Biology.",
    current: false,
  },
];

const MATRIX = [
  {
    field: "Pharmacology & Neuropharmacology",
    line: "How small molecules reach, bind and modulate neural targets, and how to model it.",
  },
  {
    field: "Neuroscience",
    line: "Circuit-level questions about how neural systems encode and change behaviour.",
  },
  {
    field: "Gene Editing",
    line: "CRISPR tooling, guide design and the computation behind predicting edit outcomes.",
  },
  {
    field: "Computer Vision",
    line: "Turning pixels into measurements, from microscopy to real-time screen understanding.",
  },
  {
    field: "Machine Learning",
    line: "Models trained on biological and behavioural data, built to stay inspectable.",
  },
  {
    field: "Native macOS Systems Engineering",
    line: "Swift, AppKit, ScreenCaptureKit and Metal tools that feel native and stay fast.",
  },
];

export default function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="scroll-mt-20 border-t border-border-subtle">
      <div className="mx-auto max-w-landing px-5 py-24 sm:px-8 sm:py-32">
        <SectionHeader index="02" label="Focus & trajectory" id="about-title" title="Interdisciplinary by design" />

        <div className="mt-14 grid grid-cols-1 gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div>
            <h3 className="font-mono text-[13px] font-medium tracking-[0.12em] text-text-muted uppercase">
              Identity &amp; trajectory
            </h3>
            <p className="mt-5 text-[17px] text-text-secondary">
              I study a combined <span className="text-text-primary">Computer Science + Biology</span> major with minors
              in <span className="text-text-primary">Pharmaceutical Sciences</span> and{" "}
              <span className="text-text-primary">Entrepreneurial Startups</span> at{" "}
              <span className="text-text-primary">Northeastern University</span> (Class of 2030).
            </p>
            <p className="mt-4 text-[17px] text-text-secondary">
              This fall I&apos;m completing the <span className="text-text-primary">NUin program</span> abroad in
              Northern Ireland at <span className="text-text-primary">Queen&apos;s University Belfast</span>, before
              moving to Northeastern&apos;s <span className="text-text-primary">Boston</span> campus from Spring 2027
              onward.
            </p>

            <ol className="mt-9 border-t border-border-subtle">
              {TRAJECTORY.map((step) => (
                <li
                  key={step.when}
                  className="grid grid-cols-[120px_minmax(0,1fr)] gap-4 border-b border-border-subtle py-4 sm:grid-cols-[150px_minmax(0,1fr)]"
                >
                  <span className="flex items-center gap-2 font-mono text-[13px] text-text-muted">
                    {step.current ? (
                      <span aria-label="current" className="size-1.5 shrink-0 rounded-pill bg-accent-bio" />
                    ) : (
                      <span aria-hidden className="size-1.5 shrink-0 rounded-pill border border-border-strong" />
                    )}
                    {step.when}
                  </span>
                  <span>
                    <span className="block text-[15px] font-medium text-text-primary">{step.where}</span>
                    <span className="block text-[14px] text-text-secondary">{step.what}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div id="focus" className="scroll-mt-24">
            <h3 className="font-mono text-[13px] font-medium tracking-[0.12em] text-text-muted uppercase">
              Research &amp; technical matrix
            </h3>
            <ul className="mt-5 border-t border-border-subtle">
              {MATRIX.map((row, i) => (
                <li
                  key={row.field}
                  className="group grid grid-cols-[36px_minmax(0,1fr)] gap-x-4 border-b border-border-subtle py-5 transition-colors hover:bg-surface sm:grid-cols-[44px_minmax(0,1fr)]"
                >
                  <span className="pt-0.5 pl-1 font-mono text-[13px] text-text-muted transition-colors group-hover:text-accent-amber">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <p className="font-display text-[19px] text-text-primary">{row.field}</p>
                    <p className="mt-1 text-[15px] text-text-secondary">{row.line}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
