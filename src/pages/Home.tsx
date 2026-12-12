/**
 * Home (OWNER: home agent). Image-led agency homepage that feeds the other pages:
 * Hero (particle $1 → ×3 → V → footage) · Casos reales · 4 Pilares (cream) · Regla 1‑3 + calculator (#auditoria)
 * · reel film strip · Akira · FAQ (cream, #faq). The closing CTA over footage is the shared SiteFooter one.
 */
import Hero from "../sections/Hero";
import Cases from "../sections/Cases";
import Pillars from "../sections/Pillars";
import Rule13 from "../sections/Rule13";
import AuditSection from "../features/lead-funnel/AuditSection";
import ReelStrip from "../sections/ReelStrip";
import AkiraShowcase from "../features/akira/AkiraShowcase";
import Faq from "../sections/Faq";

export default function Home() {
  return (
    <>
      <Hero />
      <Cases />
      <Pillars />
      <Rule13 />
      <AuditSection />
      <ReelStrip />
      <AkiraShowcase />
      <Faq />
    </>
  );
}
