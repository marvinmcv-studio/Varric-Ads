/**
 * /casos — the proof engine. Pinned horizontal case reel (signature) → editorial index of every case →
 * cream feature with Diego on camera. The 3-part CTA → /auditoria is the global footer band (SiteFooter). All facts from src/content/cases.ts.
 */
import { getCase } from "../content/cases";
import CaseGallery from "../components/cases/CaseGallery";
import CaseIndex from "../components/cases/CaseIndex";
import Testimonial from "../components/cases/Testimonial";

export default function Casos() {
  const featured = getCase("diego-aviles");
  return (
    <>
      <CaseGallery />
      <CaseIndex />
      {featured && <Testimonial c={featured} light link />}
    </>
  );
}
