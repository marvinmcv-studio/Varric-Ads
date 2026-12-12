/** Case pages icon set: 24px grid, 1.5 stroke, round caps (matches sections/parts/icons). */
const base = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, viewBox: "0 0 24 24", "aria-hidden": true };

export const ArrowRight = ({ className = "size-5" }: { className?: string }) => (
  <svg {...base} className={className}><path d="M4 12h15M13 6l6 6-6 6" /></svg>
);
export const ArrowUpRight = ({ className = "size-5" }: { className?: string }) => (
  <svg {...base} className={className}><path d="M7 17 17 7M8 7h9v9" /></svg>
);
export const ArrowLeft = ({ className = "size-5" }: { className?: string }) => (
  <svg {...base} className={className}><path d="M20 12H5M11 6l-6 6 6 6" /></svg>
);
