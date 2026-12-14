/** Varric "V" monogram (vector of the mark used on their carousels). `draw` adds pathLength=1 for stroke-draw animations. */
export default function VMark({ className = "", strokeWidth = 2.9, draw = false, title }: { className?: string; strokeWidth?: number; draw?: boolean; title?: string }) {
  return (
    <svg viewBox="0 0 100 88" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="miter" strokeMiterlimit={10}
      className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <path d="M61 53.5L37 3H3L50 84L97 3H63L39 53.5" {...(draw ? { pathLength: 1, strokeDasharray: 1, "data-curtain-draw": "" } : {})} />
    </svg>
  );
}
