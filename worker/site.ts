/**
 * Edge layer for HTML: real 404 status for unknown paths, per-route <head> (title, description,
 * canonical, Open Graph, Twitter) so links shared on WhatsApp/Facebook/LinkedIn preview the right page
 * (their crawlers don't run JS), JSON-LD for the business, plus robots.txt and sitemap.xml.
 */
import { routes } from "../src/router/routes";
import { cases, agency } from "../src/content/cases";
import { metaFor, plain, DEFAULT_IMAGE, type PageMeta } from "../src/router/meta";

export { metaFor };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function headTags(origin: string, path: string, m: PageMeta): string {
  const url = origin + (path === "/" ? "/" : path.replace(/\/+$/, ""));
  const img = origin + m.image;
  const ld = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: "Varric Ads",
    description: plain(agency.positioning ?? "Agencia de ventas con Meta Ads y TikTok Ads."),
    url: origin + "/",
    logo: origin + "/brand/favicon.svg",
    image: origin + DEFAULT_IMAGE,
    areaServed: ["Bolivia", "Paraguay"],
    address: { "@type": "PostalAddress", addressLocality: "Santa Cruz de la Sierra", addressCountry: "BO" },
    sameAs: ["https://www.instagram.com/varric.ads/", "https://www.facebook.com/p/Varric-Ads-61589122692701/"],
  };
  return [
    `<link rel="canonical" href="${esc(url)}">`,
    `<meta property="og:url" content="${esc(url)}">`,
    `<meta property="og:site_name" content="Varric Ads">`,
    `<meta property="og:locale" content="es_BO">`,
    `<meta property="og:title" content="${esc(m.title)}">`,
    `<meta property="og:description" content="${esc(m.description)}">`,
    `<meta property="og:image" content="${esc(img)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${esc(m.title)}">`,
    `<meta name="twitter:description" content="${esc(m.description)}">`,
    `<meta name="twitter:image" content="${esc(img)}">`,
    m.found && !m.noindex ? "" : `<meta name="robots" content="noindex">`,
    `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`,
  ].join("");
}

/** Rewrites the SPA shell for this path and sets the right status. */
export function renderShell(res: Response, origin: string, path: string): Response {
  const m = metaFor(path);
  const rewritten = new HTMLRewriter()
    .on("title", { element(e) { e.setInnerContent(m.title); } })
    .on('meta[name="description"]', { element(e) { e.setAttribute("content", m.description); } })
    // drop the static OG tags from index.html; ours replace them
    .on('meta[property^="og:"]', { element(e) { e.remove(); } })
    .on("head", { element(e) { e.append(headTags(origin, path, m), { html: true }); } })
    .transform(res);
  const headers = new Headers(rewritten.headers);
  headers.set("cache-control", "public, max-age=0, must-revalidate");
  return new Response(rewritten.body, { status: m.found ? 200 : 404, headers });
}

export function robots(origin: string): Response {
  const body = `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /admin\n\nSitemap: ${origin}/sitemap.xml\n`;
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } });
}

export function sitemap(origin: string): Response {
  const paths = [...routes.map((r) => r.path), ...cases.map((c) => `/casos/${c.slug}`)];
  const urls = paths.map((p) => `<url><loc>${origin}${p}</loc><changefreq>monthly</changefreq><priority>${p === "/" ? "1.0" : p.startsWith("/casos/") ? "0.7" : "0.8"}</priority></url>`).join("");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
    { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" } });
}
