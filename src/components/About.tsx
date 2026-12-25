import { SectionHeader } from "./SectionHeader";

const TIMELINE = [
  {
    when: "Jun 2024 – Aug 2026",
    where: "Zerum IT, Brasília",
    what: "Business Intelligence Intern",
    now: false,
  },
  {
    when: "Fall 2026",
    where: "Queen's University Belfast",
    what: "NUin program abroad",
    now: true,
  },
  {
    when: "Spring 2027 onward",
    where: "Northeastern University, Boston",
    what: "B.S. Computer Science & Biology, Class of 2030",
    now: false,
  },
];

const em = "text-text-primary";

export default function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="scroll-mt-20 border-t border-border-subtle">
      <div className="mx-auto max-w-landing px-5 py-24 sm:px-8 sm:py-32">
        <SectionHeader id="about-title" title="About" />

        <div className="mt-10 grid grid-cols-1 gap-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-20">
          <div className="max-w-[640px] space-y-5 text-[17px] text-text-secondary">
            <p>
              I&apos;m studying <span className={em}>Computer Science and Biology</span> at Northeastern, with minors in
              Pharmaceutical Sciences and Entrepreneurial Startups. What fascinates me most is{" "}
              <span className={em}>pharmacology and neuropharmacology</span>: how one molecule can reach a receptor in
              the brain and change how someone thinks, feels or recovers. <span className={em}>Neuroscience</span>,{" "}
              <span className={em}>gene editing</span>, <span className={em}>machine learning</span> and{" "}
              <span className={em}>computer vision</span> are the other things I can&apos;t stop reading about, because
              together they&apos;re how that work gets faster.
            </p>
            <p>
              Bringing a drug to patients still takes over a decade, and most candidates fail along the way. I want to
              use computation and machine learning to change that, starting with neurological and psychiatric
              conditions, and I want to do it by <span className={em}>building companies</span>. Whether that ends up
              being biotech, neurotech, computational drug discovery or cybersecurity, I&apos;d rather find out by
              building than by guessing.
            </p>
            <p>
              So far that&apos;s meant a business intelligence internship at <span className={em}>Zerum IT</span>, a
              Brazilian cybersecurity company that builds software for government, and designing, building and
              shipping <span className={em}>five native macOS apps</span> on my own.
            </p>
          </div>

          <div>
            <h3 className="text-[19px] text-text-primary">Where I&apos;ve been</h3>
            <ol className="mt-4 border-t border-border-subtle">
              {TIMELINE.map((step) => (
                <li key={step.when} className="border-b border-border-subtle py-4">
                  <p className="flex items-center gap-2 text-[14px] text-text-muted">
                    {step.when}
                    {step.now ? <span className="font-medium text-accent-bio">Now</span> : null}
                  </p>
                  <p className="mt-1 text-[16px] font-medium text-text-primary">{step.where}</p>
                  <p className="text-[15px] text-text-secondary">{step.what}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
