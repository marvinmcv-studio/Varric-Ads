/** Renders config-style copy where `*word*` marks the gold serif accent (→ <em>). */
export function Accent({ text }: { text: string }) {
  const parts = text.split("*");
  return <>{parts.map((p, i) => (i % 2 ? <em key={i}>{p}</em> : <span key={i}>{p}</span>))}</>;
}

/** "US$21.600" — dot thousands separator, always grouped (es-BO Intl skips grouping on 4 digits). */
export const usd = (n: number) => "US$" + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
