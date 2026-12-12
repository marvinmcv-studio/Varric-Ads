/**
 * Nav (OWNER: shell agent). The real header lives in components/layout/SiteNav.tsx; this file stays for
 * older imports. `Wordmark` is kept for the Preloader (type-only lockup, no V mark).
 */
import BrandWordmark from "./brand/Wordmark";

export function Wordmark({ className = "" }: { className?: string }) {
  return <BrandWordmark className={className} mark={false} />;
}

export { default } from "./layout/SiteNav";
