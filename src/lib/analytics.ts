/**
 * Tiny analytics shim. Pushes to dataLayer (GA4/GTM) and fbq (Meta Pixel) if present.
 * Add pixels later in index.html — events are already wired.
 */
type Props = Record<string, string | number | boolean | undefined>;
declare global {
  interface Window { dataLayer?: unknown[]; fbq?: (...args: unknown[]) => void; ttq?: { track: (e: string, p?: Props) => void } }
}
const FB_MAP: Record<string, string> = { lead_captured: "Lead", calculator_started: "ViewContent", booking_clicked: "Schedule" };

export function track(event: string, props: Props = {}) {
  try {
    window.dataLayer?.push({ event, ...props });
    if (FB_MAP[event]) window.fbq?.("track", FB_MAP[event], props);
    window.ttq?.track(event, props);
    if (import.meta.env.DEV) console.debug("[track]", event, props);
  } catch { /* never break UX for analytics */ }
}
