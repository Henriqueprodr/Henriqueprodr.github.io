/** Four amber corner ticks that appear on hover of the nearest `.group`. */
export function CornerTicks() {
  const tick =
    "pointer-events-none absolute size-2.5 border-accent-amber opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100";
  return (
    <>
      <span aria-hidden className={`${tick} -top-px -left-px rounded-tl-card border-t border-l`} />
      <span aria-hidden className={`${tick} -top-px -right-px rounded-tr-card border-t border-r`} />
      <span aria-hidden className={`${tick} -bottom-px -left-px rounded-bl-card border-b border-l`} />
      <span aria-hidden className={`${tick} -right-px -bottom-px rounded-br-card border-r border-b`} />
    </>
  );
}
