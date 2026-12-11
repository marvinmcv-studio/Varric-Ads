import { useEffect } from "react";
import { initMotion } from "./lib/motion";
import Nav from "./components/Nav";
import Hero from "./sections/Hero";
import Problem from "./sections/Problem";
import Rule13 from "./sections/Rule13";
import AuditSection from "./features/lead-funnel/AuditSection";
import Proof from "./sections/Proof";
import Offer from "./sections/Offer";
import AkiraShowcase from "./features/akira/AkiraShowcase";
import Process from "./sections/Process";
import Faq from "./sections/Faq";
import FinalCta from "./sections/FinalCta";
import Footer from "./sections/Footer";
import AkiraWidget from "./features/akira/AkiraWidget";
import ExitIntent from "./features/lead-funnel/ExitIntent";
import StickyCta from "./features/lead-funnel/StickyCta";
import AuditPage from "./features/lead-funnel/AuditPage";

/**
 * Page order follows Hormozi's sequence: Hook → Problem (specific negatives) → Mechanism (Regla 1‑3)
 * → LEAD MAGNET (calculator + gate) → Proof → Offer → Akira → Process → FAQ → Final CTA.
 * /auditoria renders the standalone funnel route (for ads traffic).
 */
export default function App() {
  useEffect(() => { initMotion(); }, []);
  const path = typeof location !== "undefined" ? location.pathname.replace(/\/+$/, "") : "";

  if (path === "/auditoria") {
    return (<><AuditPage /><AkiraWidget /></>);
  }
  return (
    <>
      <Nav />
      <main id="main">
        <Hero />
        <Problem />
        <Rule13 />
        <AuditSection />
        <Proof />
        <Offer />
        <AkiraShowcase />
        <Process />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
      <StickyCta />
      <ExitIntent />
      <AkiraWidget />
    </>
  );
}
