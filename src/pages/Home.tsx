// OWNER: home agent. v1 composition kept as a starting point — rework per docs/BUILD_BRIEF_V2.md.
import Hero from "../sections/Hero";
import Problem from "../sections/Problem";
import Rule13 from "../sections/Rule13";
import AuditSection from "../features/lead-funnel/AuditSection";
import Proof from "../sections/Proof";
import Offer from "../sections/Offer";
import AkiraShowcase from "../features/akira/AkiraShowcase";
import Process from "../sections/Process";
import Faq from "../sections/Faq";
import FinalCta from "../sections/FinalCta";
export default function Home() {
  return (<><Hero /><Problem /><Rule13 /><AuditSection /><Proof /><Offer /><AkiraShowcase /><Process /><Faq /><FinalCta /></>);
}
