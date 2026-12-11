/** One authored icon family: 24px grid, 1.5 stroke, round caps. */
type P = { className?: string };
const base = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, viewBox: "0 0 24 24", "aria-hidden": true };

export const ArrowRight = ({ className = "size-5" }: P) => (
  <svg {...base} className={className}><path d="M4 12h15M13 6l6 6-6 6" /></svg>
);
export const ArrowUpRight = ({ className = "size-4" }: P) => (
  <svg {...base} className={className}><path d="M7 17 17 7M8 7h9v9" /></svg>
);
export const Play = ({ className = "size-6" }: P) => (
  <svg {...base} className={className}><path d="M8 5.5v13l10.5-6.5L8 5.5Z" fill="currentColor" /></svg>
);
export const Plus = ({ className = "size-5" }: P) => (
  <svg {...base} className={className}><path d="M12 5v14M5 12h14" /></svg>
);
export const Spark = ({ className = "size-5" }: P) => (
  <svg {...base} className={className}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" /></svg>
);
export const Check = ({ className = "size-5" }: P) => (
  <svg {...base} className={className}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
);
