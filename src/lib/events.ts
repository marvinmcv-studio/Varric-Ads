/** Cross-feature UI events (Akira ⇄ funnel ⇄ nav). Use these helpers, not ad-hoc strings. */
export const EVT = { openAudit: "varric:open-audit", openAkira: "varric:open-akira", bookCall: "varric:book-call" } as const;
export const emit = (name: (typeof EVT)[keyof typeof EVT], detail?: unknown) =>
  window.dispatchEvent(new CustomEvent(name, { detail }));
export const on = (name: (typeof EVT)[keyof typeof EVT], fn: (e: CustomEvent) => void) => {
  const h = (e: Event) => fn(e as CustomEvent);
  window.addEventListener(name, h);
  return () => window.removeEventListener(name, h);
};
