import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="mx-auto flex min-h-[70svh] max-w-editorial flex-col items-start justify-center px-5 pt-16 sm:px-8">
      <p className="font-mono text-[13px] tracking-[0.12em] text-text-muted">ERR 404 · BEYOND THE EVENT HORIZON</p>
      <h1 className="mt-4 text-[clamp(36px,6vw,56px)] text-text-primary">Nothing escapes from here.</h1>
      <p className="mt-4 text-[17px] text-text-secondary">That page doesn&apos;t exist, or it fell in.</p>
      <Link
        href="/"
        className="mt-8 rounded-sm text-[15px] text-text-secondary underline decoration-border-strong decoration-dotted underline-offset-4 hover:text-accent-amber hover:decoration-accent-amber"
      >
        ← Back to the home page
      </Link>
    </main>
  );
}
